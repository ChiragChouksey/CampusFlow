import { MessageStatus, NotificationChannel } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export function isEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY);
}

export async function sendEmailNotification(params: {
  schoolId: string;
  to: string;
  subject: string;
  html: string;
  recipientUserId?: string;
  type?: string;
}) {
  const configured = isEmailConfigured();
  let status: MessageStatus = MessageStatus.DEMO_SENT;

  if (configured) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.EMAIL_FROM || "noreply@edupulse.ai",
          to: [params.to],
          subject: params.subject,
          html: params.html,
        }),
      });
      status = res.ok ? MessageStatus.SENT : MessageStatus.FAILED;
    } catch {
      status = MessageStatus.FAILED;
    }
  }

  await prisma.notification.create({
    data: {
      schoolId: params.schoolId,
      recipientId: params.recipientUserId ?? null,
      title: params.subject,
      message: params.html.replace(/<[^>]+>/g, "").slice(0, 240),
      channel: NotificationChannel.EMAIL,
      type: params.type ?? "EMAIL",
      status,
      metadata: { to: params.to, isDemo: !configured },
    },
  });

  return { success: status !== MessageStatus.FAILED, isDemo: !configured };
}
