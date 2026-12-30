import { NextRequest, NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { sendWhatsAppNotification } from "@/lib/integrations/whatsapp";

export async function POST(req: NextRequest) {
  const auth = await requireAuth([Role.SUPER_ADMIN, Role.SCHOOL_ADMIN]);
  if (auth.error || !auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await req.json().catch(() => ({}));
  const feeRecordId: string | undefined = body.feeRecordId;

  const where: Record<string, unknown> = feeRecordId
    ? { id: feeRecordId }
    : {
        status: { in: ["PENDING", "PARTIAL", "OVERDUE"] },
        ...(auth.session.schoolId ? { schoolId: auth.session.schoolId } : {}),
      };

  const pendingFees = await prisma.feeRecord.findMany({
    where,
    include: {
      school: true,
      student: {
        include: {
          parent: { include: { user: { select: { id: true, name: true } } } },
        },
      },
    },
  });

  let sentCount = 0;
  for (const fee of pendingFees) {
    const balance = fee.amount - fee.paidAmount;
    const dueStr = fee.dueDate.toISOString().slice(0, 10);
    const res = await sendWhatsAppNotification({
      schoolId: fee.schoolId,
      recipientPhone: fee.student.parent.whatsappNumber,
      recipientName: fee.student.parent.user.name,
      recipientUserId: fee.student.parent.user.id,
      templateName: fee.status === "OVERDUE" ? "fee_reminder_overdue" : "fee_reminder_upcoming",
      category: "FEE_REMINDER",
      messageBody: `💳 ${fee.school.name} Fee Reminder: ${fee.title} for ${fee.student.name} has a pending balance of ₹${balance.toLocaleString()} (Due: ${dueStr}). Status: ${fee.status}.`,
    });

    if (res.success) {
      sentCount++;
      await prisma.feeRecord.update({
        where: { id: fee.id },
        data: { reminderSentAt: new Date() },
      });
    }
  }

  return NextResponse.json({
    sentCount,
    totalTargeted: pendingFees.length,
  });
}
