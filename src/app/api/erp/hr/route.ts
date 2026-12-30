import { NextRequest, NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function GET() {
  const auth = await requireAuth([Role.SUPER_ADMIN, Role.SCHOOL_ADMIN, Role.TEACHER]);
  if (auth.error || !auth.session) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const where = auth.session.schoolId ? { schoolId: auth.session.schoolId } : {};

  const [leaves, payrolls] = await Promise.all([
    prisma.staffLeave.findMany({ where, orderBy: { createdAt: "desc" } }),
    auth.session.role === Role.TEACHER
      ? prisma.payrollRecord.findMany({ where: { ...where, staffName: auth.session.name }, orderBy: { paidAt: "desc" } })
      : prisma.payrollRecord.findMany({ where, orderBy: { paidAt: "desc" } }),
  ]);

  return NextResponse.json({ leaves, payrolls });
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth([Role.SUPER_ADMIN, Role.SCHOOL_ADMIN, Role.TEACHER]);
  if (auth.error || !auth.session) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const schoolId = auth.session.schoolId || (await prisma.school.findFirst())?.id;
  if (!schoolId) return NextResponse.json({ error: "No school context" }, { status: 400 });

  const body = await req.json();
  if (body.type === "LEAVE") {
    const leave = await prisma.staffLeave.create({
      data: {
        schoolId,
        staffName: body.staffName || auth.session.name,
        staffEmail: body.staffEmail || auth.session.email,
        leaveType: body.leaveType || "CASUAL",
        fromDate: new Date(body.fromDate),
        toDate: new Date(body.toDate),
        reason: body.reason,
      },
    });
    return NextResponse.json({ leave }, { status: 201 });
  }

  if (body.type === "PAYROLL" && (auth.session.role === Role.SUPER_ADMIN || auth.session.role === Role.SCHOOL_ADMIN)) {
    const base = Number(body.baseSalary || 0);
    const allowances = Number(body.allowances || 0);
    const deductions = Number(body.deductions || 0);
    const payroll = await prisma.payrollRecord.create({
      data: {
        schoolId,
        staffName: body.staffName,
        designation: body.designation || "Faculty",
        month: body.month || "December 2026",
        baseSalary: base,
        allowances,
        deductions,
        netPay: base + allowances - deductions,
      },
    });
    return NextResponse.json({ payroll }, { status: 201 });
  }

  return NextResponse.json({ error: "Invalid HR action" }, { status: 400 });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAuth([Role.SUPER_ADMIN, Role.SCHOOL_ADMIN]);
  if (auth.error || !auth.session) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { leaveId, status } = await req.json();
  const updated = await prisma.staffLeave.update({
    where: { id: leaveId },
    data: { status },
  });
  return NextResponse.json({ leave: updated });
}
