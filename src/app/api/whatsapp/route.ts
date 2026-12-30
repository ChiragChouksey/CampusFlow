import { NextRequest, NextResponse } from "next/server";
import { MessageDirection, MessageStatus, Role } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { isWhatsAppConfigured, sendWhatsAppNotification } from "@/lib/integrations/whatsapp";
import { generateGroundedSchoolAnswer } from "@/lib/integrations/ai-assistant";

export async function GET() {
  const auth = await requireAuth([Role.SUPER_ADMIN, Role.SCHOOL_ADMIN, Role.TEACHER]);
  if (auth.error || !auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const where = auth.session.schoolId ? { schoolId: auth.session.schoolId } : {};

  const [messages, parentsCount, consentedCount] = await Promise.all([
    prisma.whatsAppMessage.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 60,
    }),
    prisma.parent.count({ where }),
    prisma.parent.count({ where: { ...where, whatsappConsent: true } }),
  ]);

  return NextResponse.json({
    configured: isWhatsAppConfigured(),
    mode: isWhatsAppConfigured() ? "LIVE_CLOUD_API" : "DEMO_MODE",
    stats: {
      totalMessages: messages.length,
      parentsCount,
      consentedCount,
    },
    messages,
  });
}

const actionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("SEND_MESSAGE"),
    recipientPhone: z.string().min(7),
    recipientName: z.string().optional(),
    category: z.string().default("GENERAL"),
    messageBody: z.string().min(3),
  }),
  z.object({
    action: z.literal("SIMULATE_INBOUND"),
    senderPhone: z.string().min(7),
    senderName: z.string().default("Parent"),
    messageBody: z.string().min(2),
  }),
]);

export async function POST(req: NextRequest) {
  const auth = await requireAuth([Role.SUPER_ADMIN, Role.SCHOOL_ADMIN]);
  if (auth.error || !auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await req.json();
  const parsed = actionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid WhatsApp action payload" }, { status: 400 });
  }

  const schoolId = auth.session.schoolId || (await prisma.school.findFirst())?.id;
  if (!schoolId) return NextResponse.json({ error: "No school found" }, { status: 400 });

  if (parsed.data.action === "SEND_MESSAGE") {
    const result = await sendWhatsAppNotification({
      schoolId,
      recipientPhone: parsed.data.recipientPhone,
      recipientName: parsed.data.recipientName,
      category: parsed.data.category,
      templateName: "custom_admin_message",
      messageBody: parsed.data.messageBody,
      respectConsent: true,
    });
    return NextResponse.json(result, { status: 201 });
  }

  // Simulate inbound parent WhatsApp question + automated AI reply
  const inbound = await prisma.whatsAppMessage.create({
    data: {
      schoolId,
      recipientPhone: parsed.data.senderPhone,
      recipientName: parsed.data.senderName,
      direction: MessageDirection.INBOUND,
      category: "CHATBOT_QUERY",
      messageBody: parsed.data.messageBody,
      status: MessageStatus.DELIVERED,
      isDemo: !isWhatsAppConfigured(),
    },
  });

  const aiReply = await generateGroundedSchoolAnswer({
    schoolId,
    question: parsed.data.messageBody,
  });

  const outbound = await sendWhatsAppNotification({
    schoolId,
    recipientPhone: parsed.data.senderPhone,
    recipientName: parsed.data.senderName,
    category: "CHATBOT_REPLY",
    templateName: "ai_assistant_reply",
    messageBody: aiReply.answer,
    respectConsent: false,
  });

  return NextResponse.json({ inbound, outbound, aiReply }, { status: 201 });
}
