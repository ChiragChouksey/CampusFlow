import { NextRequest, NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { broadcastToClassParents } from "@/lib/integrations/whatsapp";

export async function GET() {
  const auth = await requireAuth();
  if (auth.error || !auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const { session } = auth;

  let where: Record<string, unknown> = {};
  if (session.role === Role.STUDENT && session.studentId) {
    const st = await prisma.student.findUnique({ where: { id: session.studentId }, select: { classId: true } });
    where = st ? { classId: st.classId } : { classId: "__none__" };
  } else if (session.role === Role.PARENT && session.parentId) {
    const children = await prisma.student.findMany({
      where: { parentId: session.parentId },
      select: { classId: true },
    });
    where = { classId: { in: children.map((c) => c.classId) } };
  } else if (session.role === Role.TEACHER && session.teacherId) {
    const assigned = await prisma.class.findMany({
      where: {
        OR: [
          { classTeacherId: session.teacherId },
          { subjects: { some: { teacherId: session.teacherId } } },
        ],
      },
      select: { id: true },
    });
    where = { classId: { in: assigned.map((c) => c.id) } };
  } else if (session.schoolId) {
    where = { schoolId: session.schoolId };
  }

  const examinations = await prisma.examination.findMany({
    where,
    include: {
      class: { select: { id: true, name: true, section: true } },
      subject: { select: { id: true, name: true, code: true } },
      _count: { select: { marks: true } },
    },
    orderBy: { examDate: "asc" },
  });

  return NextResponse.json({ examinations });
}

const createExamSchema = z.object({
  classId: z.string().min(1),
  subjectId: z.string().min(1),
  title: z.string().min(3),
  examType: z.string().default("TERM_EXAM"),
  examDate: z.string().min(4),
  startTime: z.string().default("09:00 AM"),
  endTime: z.string().default("12:00 PM"),
  room: z.string().default("Hall A"),
  maxMarks: z.number().positive().default(100),
  passingMarks: z.number().nonnegative().default(35),
  syllabus: z.string().optional(),
  worksheetUrl: z.string().optional(),
  notifyParents: z.boolean().default(true),
});

export async function POST(req: NextRequest) {
  const auth = await requireAuth([Role.SUPER_ADMIN, Role.SCHOOL_ADMIN, Role.TEACHER]);
  if (auth.error || !auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await req.json();
  const parsed = createExamSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid examination data", details: parsed.error.flatten() }, { status: 400 });
  }

  const subject = await prisma.subject.findUnique({
    where: { id: parsed.data.subjectId },
    include: { class: true, school: true },
  });
  if (!subject || subject.classId !== parsed.data.classId) {
    return NextResponse.json({ error: "Invalid class or subject" }, { status: 400 });
  }

  const exam = await prisma.examination.create({
    data: {
      schoolId: subject.schoolId,
      classId: parsed.data.classId,
      subjectId: parsed.data.subjectId,
      title: parsed.data.title,
      examType: parsed.data.examType,
      examDate: new Date(parsed.data.examDate),
      startTime: parsed.data.startTime,
      endTime: parsed.data.endTime,
      room: parsed.data.room,
      maxMarks: parsed.data.maxMarks,
      passingMarks: parsed.data.passingMarks,
      syllabus: parsed.data.syllabus,
      worksheetUrl: parsed.data.worksheetUrl,
    },
    include: { class: true, subject: true },
  });

  if (parsed.data.notifyParents) {
    await broadcastToClassParents({
      schoolId: subject.schoolId,
      classId: subject.classId,
      category: "EXAM_SCHEDULE",
      templateName: "exam_schedule_alert",
      buildMessage: (studentName) =>
        `📝 ${subject.school.name}: Exam Scheduled for ${studentName} (${subject.class.name}-${subject.class.section}) — ${parsed.data.title} (${subject.name}) on ${new Date(parsed.data.examDate).toISOString().slice(0, 10)} at ${parsed.data.startTime}.`,
    });
  }

  return NextResponse.json({ examination: exam }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAuth([Role.SUPER_ADMIN, Role.SCHOOL_ADMIN, Role.TEACHER]);
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { examinationId, resultsPublished } = await req.json();
  if (!examinationId) {
    return NextResponse.json({ error: "examinationId required" }, { status: 400 });
  }

  const exam = await prisma.examination.update({
    where: { id: examinationId },
    data: { resultsPublished: Boolean(resultsPublished) },
    include: { class: true, subject: true, school: true },
  });

  if (exam.resultsPublished) {
    await broadcastToClassParents({
      schoolId: exam.schoolId,
      classId: exam.classId,
      category: "EXAM_RESULT",
      templateName: "exam_results_published",
      buildMessage: (studentName) =>
        `🎓 ${exam.school.name}: Results published for ${exam.title} (${exam.subject.name}). View ${studentName}'s report card on the Parent Portal.`,
    });
  }

  return NextResponse.json({ examination: exam });
}
