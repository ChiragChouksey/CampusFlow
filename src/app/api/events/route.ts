import { NextRequest, NextResponse } from "next/server";
import { EventCategory, Role, TargetAudience } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { sendWhatsAppNotification } from "@/lib/integrations/whatsapp";

export async function GET() {
  const auth = await requireAuth();
  if (auth.error || !auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const where = auth.session.schoolId ? { schoolId: auth.session.schoolId } : {};
  const events = await prisma.event.findMany({
    where,
    orderBy: { eventDate: "asc" },
  });

  return NextResponse.json({ events });
}

const createEventSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(5),
  category: z.nativeEnum(EventCategory).default(EventCategory.OTHER),
  eventDate: z.string().min(4),
  startTime: z.string().default("09:30 AM"),
  endTime: z.string().default("01:00 PM"),
  venue: z.string().default("School Auditorium"),
  targetAudience: z.nativeEnum(TargetAudience).default(TargetAudience.ALL),
  notifyParents: z.boolean().default(true),
});

export async function POST(req: NextRequest) {
  const auth = await requireAuth([Role.SUPER_ADMIN, Role.SCHOOL_ADMIN]);
  if (auth.error || !auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await req.json();
  const parsed = createEventSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid event data" }, { status: 400 });
  }

  const schoolId = auth.session.schoolId || (await prisma.school.findFirst())?.id;
  if (!schoolId) return NextResponse.json({ error: "No school found" }, { status: 400 });

  const school = await prisma.school.findUnique({ where: { id: schoolId } });

  const event = await prisma.event.create({
    data: {
      schoolId,
      title: parsed.data.title,
      description: parsed.data.description,
      category: parsed.data.category,
      eventDate: new Date(parsed.data.eventDate),
      startTime: parsed.data.startTime,
      endTime: parsed.data.endTime,
      venue: parsed.data.venue,
      targetAudience: parsed.data.targetAudience,
    },
  });

  if (parsed.data.notifyParents) {
    const parents = await prisma.parent.findMany({
      where: { schoolId, whatsappConsent: true },
      include: { user: { select: { id: true, name: true } } },
    });
    for (const parent of parents) {
      await sendWhatsAppNotification({
        schoolId,
        recipientPhone: parent.whatsappNumber,
        recipientName: parent.user.name,
        recipientUserId: parent.user.id,
        templateName: "school_event_invite",
        category: "EVENT",
        messageBody: `🎉 ${school?.name || "School"} Event: "${parsed.data.title}" on ${new Date(parsed.data.eventDate).toISOString().slice(0, 10)} (${parsed.data.startTime}) at ${parsed.data.venue}.`,
      });
    }
  }

  return NextResponse.json({ event }, { status: 201 });
}
