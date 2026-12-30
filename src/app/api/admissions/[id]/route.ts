import { NextRequest, NextResponse } from "next/server";
import { AdmissionStatus, Role } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { sendWhatsAppNotification } from "@/lib/integrations/whatsapp";

const updateSchema = z.object({
  status: z.nativeEnum(AdmissionStatus).optional(),
  followUpDate: z.string().nullable().optional(),
  notes: z.string().optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth([Role.SUPER_ADMIN, Role.SCHOOL_ADMIN]);
  if (auth.error || !auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  const body = await req.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload" }, { status: 400 });
  }

  const existing = await prisma.admission.findUnique({
    where: { id },
    include: { school: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Admission enquiry not found" }, { status: 404 });
  }

  if (auth.session.role === Role.SCHOOL_ADMIN && auth.session.schoolId !== existing.schoolId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const updated = await prisma.admission.update({
    where: { id },
    data: {
      status: parsed.data.status ?? existing.status,
      followUpDate:
        parsed.data.followUpDate === null
          ? null
          : parsed.data.followUpDate
          ? new Date(parsed.data.followUpDate)
          : existing.followUpDate,
      notes: parsed.data.notes ?? existing.notes,
      assignedToId: auth.session.userId,
    },
    include: { applyingClass: { select: { name: true, section: true } } },
  });

  if (parsed.data.status && parsed.data.status !== existing.status) {
    await sendWhatsAppNotification({
      schoolId: existing.schoolId,
      recipientPhone: existing.parentPhone,
      recipientName: existing.parentName,
      templateName: "admission_status_update",
      category: "ADMISSION",
      respectConsent: false,
      messageBody: `📋 ${existing.school.name}: Update on admission enquiry ${existing.enquiryCode} for ${existing.studentName} — Status is now ${parsed.data.status.replace(/_/g, " ")}.`,
    });
  }

  return NextResponse.json({ admission: updated });
}
