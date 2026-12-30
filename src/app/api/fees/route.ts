import { NextRequest, NextResponse } from "next/server";
import { FeeStatus, Role } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function GET() {
  const auth = await requireAuth([Role.SUPER_ADMIN, Role.SCHOOL_ADMIN, Role.PARENT, Role.STUDENT]);
  if (auth.error || !auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const { session } = auth;

  let where: Record<string, unknown> = {};
  if (session.role === Role.STUDENT && session.studentId) {
    where = { studentId: session.studentId };
  } else if (session.role === Role.PARENT && session.parentId) {
    const children = await prisma.student.findMany({
      where: { parentId: session.parentId },
      select: { id: true },
    });
    where = { studentId: { in: children.map((c) => c.id) } };
  } else if (session.schoolId) {
    where = { schoolId: session.schoolId };
  }

  const feeRecords = await prisma.feeRecord.findMany({
    where,
    include: {
      student: {
        include: {
          class: { select: { name: true, section: true } },
          parent: { include: { user: { select: { name: true, phone: true } } } },
        },
      },
      payments: { orderBy: { paidAt: "desc" } },
    },
    orderBy: { dueDate: "asc" },
  });

  return NextResponse.json({ feeRecords });
}

const feeActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("CREATE"),
    studentId: z.string().min(1),
    title: z.string().min(3),
    category: z.string().default("TUITION"),
    amount: z.number().positive(),
    dueDate: z.string().min(4),
  }),
  z.object({
    action: z.literal("RECORD_PAYMENT"),
    feeRecordId: z.string().min(1),
    amount: z.number().positive(),
    paymentMethod: z.string().default("UPI"),
    notes: z.string().optional(),
  }),
]);

export async function POST(req: NextRequest) {
  const auth = await requireAuth([Role.SUPER_ADMIN, Role.SCHOOL_ADMIN]);
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const body = await req.json();
  const parsed = feeActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid fee request", details: parsed.error.flatten() }, { status: 400 });
  }

  if (parsed.data.action === "CREATE") {
    const student = await prisma.student.findUnique({ where: { id: parsed.data.studentId } });
    if (!student) return NextResponse.json({ error: "Student not found" }, { status: 404 });

    const feeRecord = await prisma.feeRecord.create({
      data: {
        schoolId: student.schoolId,
        studentId: student.id,
        title: parsed.data.title,
        category: parsed.data.category,
        amount: parsed.data.amount,
        dueDate: new Date(parsed.data.dueDate),
        status: FeeStatus.PENDING,
      },
    });
    return NextResponse.json({ feeRecord }, { status: 201 });
  }

  const fee = await prisma.feeRecord.findUnique({ where: { id: parsed.data.feeRecordId } });
  if (!fee) return NextResponse.json({ error: "Fee record not found" }, { status: 404 });

  const newPaid = Math.min(fee.paidAmount + parsed.data.amount, fee.amount);
  const newStatus = newPaid >= fee.amount ? FeeStatus.PAID : FeeStatus.PARTIAL;
  const txRef = `TXN-DEMO-${Date.now().toString().slice(-6)}`;

  await prisma.payment.create({
    data: {
      feeRecordId: fee.id,
      amount: parsed.data.amount,
      paymentMethod: parsed.data.paymentMethod,
      transactionRef: txRef,
      notes: parsed.data.notes || "Recorded by School Admin (Demo Mode)",
    },
  });

  const updated = await prisma.feeRecord.update({
    where: { id: fee.id },
    data: { paidAmount: newPaid, status: newStatus },
    include: { payments: true },
  });

  return NextResponse.json({ feeRecord: updated });
}
