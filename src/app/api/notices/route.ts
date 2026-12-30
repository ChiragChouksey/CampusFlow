import { NextRequest, NextResponse } from "next/server";
import { NoticeCategory, Role, TargetAudience } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { sendWhatsAppNotification } from "@/lib/integrations/whatsapp";

export async function GET() {
  const auth = await requireAuth();
  if (auth.error || !auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const { session } = auth;

  const where: Record<string, unknown> = {};
  if (session.schoolId) where.schoolId = session.schoolId;

  if (session.role === Role.PARENT) {
    where.targetAudience = { in: [TargetAudience.ALL, TargetAudience.PARENTS] };
  } else if (session.role === Role.TEACHER) {
    where.targetAudience = { in: [TargetAudience.ALL, TargetAudience.TEACHERS] };
  }

  const notices = await prisma.notice.findMany({
    where,
    include: { author: { select: { name: true, role: true } } },
    orderBy: [{ isPinned: "desc" }, { publishedAt: "desc" }],
  });

  return NextResponse.json({ notices });
}

const createNoticeSchema = z.object({
  title: z.string().min(3),
  content: z.string().min(5),
  category: z.nativeEnum(NoticeCategory).default(NoticeCategory.GENERAL),
  targetAudience: z.nativeEnum(TargetAudience).default(TargetAudience.ALL),
  isPinned: z.boolean().default(false),
  notifyWhatsApp: z.boolean().default(true),
});

export async function POST(req: NextRequest) {
  const auth = await requireAuth([Role.SUPER_ADMIN, Role.SCHOOL_ADMIN]);
  if (auth.error || !auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await req.json();
  const parsed = createNoticeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid notice data", details: parsed.error.flatten() }, { status: 400 });
  }

  const schoolId =
    auth.session.schoolId || (await prisma.school.findFirst())?.id;
  if (!schoolId) return NextResponse.json({ error: "No school found" }, { status: 400 });

  const school = await prisma.school.findUnique({ where: { id: schoolId } });

  const notice = await prisma.notice.create({
    data: {
      schoolId,
      authorId: auth.session.userId,
      title: parsed.data.title,
      content: parsed.data.content,
      category: parsed.data.category,
      targetAudience: parsed.data.targetAudience,
      isPinned: parsed.data.isPinned,
    },
    include: { author: { select: { name: true, role: true } } },
  });

  let notificationsSent = 0;
  if (
    parsed.data.notifyWhatsApp &&
    (parsed.data.targetAudience === TargetAudience.ALL ||
      parsed.data.targetAudience === TargetAudience.PARENTS)
  ) {
    const parents = await prisma.parent.findMany({
      where: { schoolId, whatsappConsent: true },
      include: { user: { select: { id: true, name: true } } },
    });

    for (const parent of parents) {
      const res = await sendWhatsAppNotification({
        schoolId,
        recipientPhone: parent.whatsappNumber,
        recipientName: parent.user.name,
        recipientUserId: parent.user.id,
        templateName: "school_notice_broadcast",
        category: parsed.data.category === NoticeCategory.HOLIDAY ? "HOLIDAY" : "NOTICE",
        messageBody: `📢 ${school?.name || "School"} [${parsed.data.category}]: ${parsed.data.title} — ${parsed.data.content.slice(0, 160)}`,
      });
      if (res.success) notificationsSent++;
    }
  }

  return NextResponse.json({ notice, notificationsSent }, { status: 201 });
}
