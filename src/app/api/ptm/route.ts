import { NextRequest, NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { broadcastToClassParents, sendWhatsAppNotification } from "@/lib/integrations/whatsapp";

export async function GET() {
  const auth = await requireAuth();
  if (auth.error || !auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const where = auth.session.schoolId ? { schoolId: auth.session.schoolId } : {};
  const ptms = await prisma.pTMSchedule.findMany({
    where,
    include: {
      class: { select: { id: true, name: true, section: true } },
      teacher: { include: { user: { select: { name: true } } } },
    },
    orderBy: { ptmDate: "asc" },
  });

  return NextResponse.json({ ptms });
}

const createPtmSchema = z.object({
  title: z.string().min(3),
  description: z.string().optional(),
  classId: z.string().optional(),
  teacherId: z.string().optional(),
  ptmDate: z.string().min(4),
  startTime: z.string().default("09:00 AM"),
  endTime: z.string().default("01:00 PM"),
  venue: z.string().default("Respective Classrooms"),
  meetingLink: z.string().optional(),
  notifyParents: z.boolean().default(true),
});

export async function POST(req: NextRequest) {
  const auth = await requireAuth([Role.SUPER_ADMIN, Role.SCHOOL_ADMIN, Role.TEACHER]);
  if (auth.error || !auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await req.json();
  const parsed = createPtmSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid PTM data" }, { status: 400 });
  }

  const schoolId = auth.session.schoolId || (await prisma.school.findFirst())?.id;
  if (!schoolId) return NextResponse.json({ error: "No school found" }, { status: 400 });
  const school = await prisma.school.findUnique({ where: { id: schoolId } });

  const ptm = await prisma.pTMSchedule.create({
    data: {
      schoolId,
      classId: parsed.data.classId || null,
      teacherId: parsed.data.teacherId || auth.session.teacherId || null,
      title: parsed.data.title,
      description: parsed.data.description,
      ptmDate: new Date(parsed.data.ptmDate),
      startTime: parsed.data.startTime,
      endTime: parsed.data.endTime,
      venue: parsed.data.venue,
      meetingLink: parsed.data.meetingLink,
    },
    include: {
      class: { select: { name: true, section: true } },
    },
  });

  if (parsed.data.notifyParents) {
    const dateStr = new Date(parsed.data.ptmDate).toISOString().slice(0, 10);
    if (parsed.data.classId) {
      await broadcastToClassParents({
        schoolId,
        classId: parsed.data.classId,
        category: "PTM",
        templateName: "ptm_schedule_alert",
        buildMessage: (studentName) =>
          `🤝 ${school?.name || "School"} PTM: "${parsed.data.title}" for ${studentName} on ${dateStr} (${parsed.data.startTime} - ${parsed.data.endTime}) at ${parsed.data.venue}.`,
      });
    } else {
      const parents = await prisma.parent.findMany({
        where: { schoolId, whatsappConsent: true },
        include: { user: { select: { id: true, name: true } } },
      });
      for (const p of parents) {
        await sendWhatsAppNotification({
          schoolId,
          recipientPhone: p.whatsappNumber,
          recipientName: p.user.name,
          recipientUserId: p.user.id,
          templateName: "ptm_schedule_alert",
          category: "PTM",
          messageBody: `🤝 ${school?.name || "School"} PTM: "${parsed.data.title}" on ${dateStr} (${parsed.data.startTime} - ${parsed.data.endTime}) at ${parsed.data.venue}.`,
        });
      }
    }
  }

  return NextResponse.json({ ptm }, { status: 201 });
}
