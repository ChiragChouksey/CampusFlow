import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { generateGroundedSchoolAnswer, isLLMConfigured } from "@/lib/integrations/ai-assistant";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({
      configured: isLLMConfigured(),
      conversations: [],
    });
  }

  const conversations = await prisma.chatbotConversation.findMany({
    where: { userId: session.userId },
    include: {
      messages: { orderBy: { createdAt: "asc" } },
    },
    orderBy: { updatedAt: "desc" },
    take: 10,
  });

  return NextResponse.json({
    configured: isLLMConfigured(),
    conversations,
  });
}

const askSchema = z.object({
  question: z.string().min(2).max(1000),
  conversationId: z.string().optional(),
  schoolId: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    const body = await req.json();
    const parsed = askSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Please enter a valid question" }, { status: 400 });
    }

    const schoolId =
      session?.schoolId ||
      parsed.data.schoolId ||
      (await prisma.school.findFirst({ where: { isActive: true } }))?.id;

    if (!schoolId) {
      return NextResponse.json({ error: "No school found" }, { status: 404 });
    }

    const result = await generateGroundedSchoolAnswer({
      schoolId,
      userId: session?.userId ?? null,
      role: session?.role ?? null,
      question: parsed.data.question,
    });

    let conversationId = parsed.data.conversationId;
    if (session?.userId) {
      if (!conversationId) {
        const convo = await prisma.chatbotConversation.create({
          data: {
            schoolId,
            userId: session.userId,
            channel: "WEB",
            title: parsed.data.question.slice(0, 48),
          },
        });
        conversationId = convo.id;
      }

      await prisma.chatbotMessage.createMany({
        data: [
          {
            conversationId,
            role: "user",
            content: parsed.data.question,
          },
          {
            conversationId,
            role: "assistant",
            content: result.answer,
            sources: result.sources,
          },
        ],
      });
    }

    return NextResponse.json({
      conversationId,
      answer: result.answer,
      sources: result.sources,
      mode: result.mode,
    });
  } catch (err) {
    console.error("Chatbot error:", err);
    return NextResponse.json({ error: "Assistant failed to respond" }, { status: 500 });
  }
}
