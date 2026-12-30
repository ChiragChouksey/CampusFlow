import { NextRequest, NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { sendWhatsAppNotification } from "@/lib/integrations/whatsapp";
import { sendEmailNotification } from "@/lib/integrations/email";

export async function GET() {
  const auth = await requireAuth([Role.SUPER_ADMIN, Role.SCHOOL_ADMIN]);
  if (auth.error || !auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const where =
    auth.session.role === Role.SUPER_ADMIN
      ? {}
      : { schoolId: auth.session.schoolId ?? undefined };

  const admissions = await prisma.admission.findMany({
    where,
    include: {
      applyingClass: { select: { id: true, name: true, section: true } },
      assignedTo: { select: { id: true, name: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ admissions });
}

const enquirySchema = z.object({
  schoolId: z.string().optional(),
  studentName: z.string().min(2),
  dateOfBirth: z.string().optional(),
  gender: z.string().optional(),
  applyingClassId: z.string().optional(),
  parentName: z.string().min(2),
  parentPhone: z.string().min(7),
  parentEmail: z.string().email().optional().or(z.literal("")),
  address: z.string().optional(),
  previousSchool: z.string().optional(),
  notes: z.string().optional(),
});

// Public or Authenticated Admission Enquiry Submission
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = enquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please fill all required admission enquiry fields", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const school = parsed.data.schoolId
      ? await prisma.school.findUnique({ where: { id: parsed.data.schoolId } })
      : await prisma.school.findFirst({ where: { isActive: true } });

    if (!school) {
      return NextResponse.json({ error: "School not found" }, { status: 404 });
    }

    const enquiryCode = `ENQ-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const admission = await prisma.admission.create({
      data: {
        schoolId: school.id,
        applyingClassId: parsed.data.applyingClassId || null,
        enquiryCode,
        studentName: parsed.data.studentName,
        dateOfBirth: parsed.data.dateOfBirth || null,
        gender: parsed.data.gender || null,
        parentName: parsed.data.parentName,
        parentPhone: parsed.data.parentPhone,
        parentEmail: parsed.data.parentEmail || null,
        address: parsed.data.address || null,
        previousSchool: parsed.data.previousSchool || null,
        notes: parsed.data.notes || null,
      },
      include: {
        applyingClass: { select: { name: true, section: true } },
      },
    });

    // 1. Notify Admission Department (School Admins)
    const admins = await prisma.user.findMany({
      where: { schoolId: school.id, role: Role.SCHOOL_ADMIN },
      select: { id: true, email: true },
    });

    for (const admin of admins) {
      await prisma.notification.create({
        data: {
          schoolId: school.id,
          recipientId: admin.id,
          title: `New Admission Enquiry (${enquiryCode})`,
          message: `${parsed.data.studentName} — Parent: ${parsed.data.parentName} (${parsed.data.parentPhone})`,
          type: "ADMISSION",
        },
      });
    }

    // 2. Send WhatsApp acknowledgement to parent
    const waResult = await sendWhatsAppNotification({
      schoolId: school.id,
      recipientPhone: parsed.data.parentPhone,
      recipientName: parsed.data.parentName,
      templateName: "admission_acknowledgement",
      category: "ADMISSION",
      respectConsent: false,
      messageBody: `✅ Thank you, ${parsed.data.parentName}! Your admission enquiry (${enquiryCode}) for ${parsed.data.studentName} at ${school.name} has been received. Our admissions team will reach out within 24 hours.`,
    });

    // 3. Send Email acknowledgement if email provided
    if (parsed.data.parentEmail) {
      await sendEmailNotification({
        schoolId: school.id,
        to: parsed.data.parentEmail,
        subject: `Admission Enquiry Received (${enquiryCode}) - ${school.name}`,
        html: `<p>Dear ${parsed.data.parentName},</p><p>We have received your admission enquiry <strong>${enquiryCode}</strong> for <strong>${parsed.data.studentName}</strong>.</p><p>Our admissions counselor will contact you shortly.</p>`,
        type: "ADMISSION",
      });
    }

    return NextResponse.json(
      {
        admission,
        whatsappNotification: {
          sent: waResult.success,
          isDemo: waResult.isDemo,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Admission enquiry error:", err);
    return NextResponse.json({ error: "Failed to submit enquiry" }, { status: 500 });
  }
}
