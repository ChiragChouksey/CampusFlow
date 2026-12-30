import { NextRequest, NextResponse } from "next/server";
import { MessageDirection, MessageStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { generateGroundedSchoolAnswer } from "@/lib/integrations/ai-assistant";
import { sendWhatsAppNotification } from "@/lib/integrations/whatsapp";

// Official WhatsApp Business Cloud API Webhook Verification
export async function GET(req: NextRequest) {
  const mode = req.nextUrl.searchParams.get("hub.mode");
  const token = req.nextUrl.searchParams.get("hub.verify_token");
  const challenge = req.nextUrl.searchParams.get("hub.challenge");

  const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN || "school-ai-webhook-verify";

  if (mode === "subscribe" && token === verifyToken && challenge) {
    return new NextResponse(challenge, { status: 200 });
  }

  return NextResponse.json({ error: "Verification failed" }, { status: 403 });
}

// Inbound WhatsApp Cloud API Webhook Handler
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const message = body?.entry?.[0]?.changes?.[0]?.value?.messages?.[0];
    if (!message || message.type !== "text") {
      return NextResponse.json({ status: "ignored" });
    }

    const fromPhone = message.from as string;
    const textBody = message.text?.body as string;

    const parent = await prisma.parent.findFirst({
      where: { whatsappNumber: { contains: fromPhone.slice(-10) } },
      include: { user: true },
    });

    const school = parent
      ? await prisma.school.findUnique({ where: { id: parent.schoolId } })
      : await prisma.school.findFirst();

    if (!school) {
      return NextResponse.json({ status: "no_school" });
    }

    await prisma.whatsAppMessage.create({
      data: {
        schoolId: school.id,
        recipientPhone: fromPhone,
        recipientName: parent?.user.name ?? "WhatsApp Parent",
        direction: MessageDirection.INBOUND,
        category: "CHATBOT_QUERY",
        messageBody: textBody,
        status: MessageStatus.DELIVERED,
        externalId: message.id,
        isDemo: false,
      },
    });

    const aiReply = await generateGroundedSchoolAnswer({
      schoolId: school.id,
      userId: parent?.userId ?? null,
      role: parent ? "PARENT" : null,
      question: textBody,
    });

    await sendWhatsAppNotification({
      schoolId: school.id,
      recipientPhone: fromPhone,
      recipientName: parent?.user.name,
      recipientUserId: parent?.userId,
      category: "CHATBOT_REPLY",
      messageBody: aiReply.answer,
    });

    return NextResponse.json({ status: "processed" });
  } catch (err) {
    console.error("WhatsApp webhook error:", err);
    return NextResponse.json({ status: "error" }, { status: 500 });
  }
}
