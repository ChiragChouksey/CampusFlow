import { MessageDirection, MessageStatus, NotificationChannel } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export interface SendWhatsAppParams {
  schoolId: string;
  recipientPhone: string;
  recipientName?: string;
  recipientUserId?: string;
  templateName?: string;
  category: string;
  messageBody: string;
  respectConsent?: boolean;
}

export function isWhatsAppConfigured(): boolean {
  return Boolean(
    process.env.WHATSAPP_API_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID
  );
}

export async function sendWhatsAppNotification(params: SendWhatsAppParams) {
  const {
    schoolId,
    recipientPhone,
    recipientName,
    recipientUserId,
    templateName,
    category,
    messageBody,
    respectConsent = true,
  } = params;

  // Check parent opt-in consent if applicable
  if (respectConsent && recipientPhone) {
    const normalized = recipientPhone.replace(/\s+/g, "");
    const parent = await prisma.parent.findFirst({
      where: {
        schoolId,
        whatsappNumber: normalized,
      },
      select: { whatsappConsent: true },
    });
    if (parent && !parent.whatsappConsent) {
      return {
        success: false,
        skipped: true,
        reason: "Parent opted out of WhatsApp notifications",
        isDemo: !isWhatsAppConfigured(),
      };
    }
  }

  const configured = isWhatsAppConfigured();
  let status: MessageStatus = MessageStatus.DEMO_SENT;
  let externalId: string | null = `demo_wa_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  let isDemo = true;

  if (configured) {
    try {
      const version = process.env.WHATSAPP_API_VERSION || "v21.0";
      const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID!;
      const token = process.env.WHATSAPP_API_TOKEN!;

      const res = await fetch(
        `https://graph.facebook.com/${version}/${phoneNumberId}/messages`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            messaging_product: "whatsapp",
            to: recipientPhone.replace(/[^\d]/g, ""),
            type: "text",
            text: { body: messageBody },
          }),
        }
      );

      if (res.ok) {
        const data = await res.json();
        status = MessageStatus.SENT;
        externalId = data?.messages?.[0]?.id ?? null;
        isDemo = false;
      } else {
        status = MessageStatus.FAILED;
        isDemo = false;
      }
    } catch {
      status = MessageStatus.FAILED;
      isDemo = false;
    }
  }

  const record = await prisma.whatsAppMessage.create({
    data: {
      schoolId,
      recipientPhone,
      recipientName: recipientName ?? null,
      direction: MessageDirection.OUTBOUND,
      templateName: templateName ?? null,
      category,
      messageBody,
      status,
      externalId,
      isDemo,
    },
  });

  await prisma.notification.create({
    data: {
      schoolId,
      recipientId: recipientUserId ?? null,
      title: `WhatsApp ${category.replace(/_/g, " ")}`,
      message: messageBody,
      channel: NotificationChannel.WHATSAPP,
      type: category,
      status,
      metadata: {
        whatsAppMessageId: record.id,
        recipientPhone,
        isDemo,
      },
    },
  });

  return {
    success: status !== MessageStatus.FAILED,
    isDemo,
    record,
  };
}

export async function broadcastToClassParents(params: {
  schoolId: string;
  classId: string;
  category: string;
  templateName: string;
  buildMessage: (studentName: string, parentName: string) => string;
}) {
  const students = await prisma.student.findMany({
    where: { schoolId: params.schoolId, classId: params.classId, isActive: true },
    include: {
      parent: {
        include: { user: { select: { id: true, name: true } } },
      },
    },
  });

  const results = [];
  for (const student of students) {
    if (!student.parent.whatsappConsent) continue;
    const res = await sendWhatsAppNotification({
      schoolId: params.schoolId,
      recipientPhone: student.parent.whatsappNumber,
      recipientName: student.parent.user.name,
      recipientUserId: student.parent.user.id,
      templateName: params.templateName,
      category: params.category,
      messageBody: params.buildMessage(student.name, student.parent.user.name),
    });
    results.push(res);
  }
  return results;
}
