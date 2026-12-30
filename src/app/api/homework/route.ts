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
    where = {
      OR: [
        { teacherId: session.teacherId },
        { classId: { in: assigned.map((c) => c.id) } },
      ],
    };
  } else if (session.schoolId) {
    where = { schoolId: session.schoolId };
  }

  const homeworks = await prisma.homework.findMany({
    where,
    include: {
      class: { select: { id: true, name: true, section: true } },
      subject: { select: { id: true, name: true, code: true } },
      teacher: { include: { user: { select: { name: true } } } },
      attachments: true,
    },
    orderBy: { publishedAt: "desc" },
  });

  return NextResponse.json({ homeworks });
}

const createHomeworkSchema = z.object({
  classId: z.string().min(1),
  subjectId: z.string().min(1),
  title: z.string().min(3),
  description: z.string().min(5),
  dueDate: z.string().min(4),
  notifyParents: z.boolean().default(true),
  attachments: z
    .array(
      z.object({
        fileName: z.string(),
        fileUrl: z.string(),
        fileType: z.string(),
        fileSize: z.number(),
      })
    )
    .optional(),
});

export async function POST(req: NextRequest) {
  const auth = await requireAuth([Role.SUPER_ADMIN, Role.SCHOOL_ADMIN, Role.TEACHER]);
  if (auth.error || !auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await req.json();
  const parsed = createHomeworkSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid homework payload", details: parsed.error.flatten() }, { status: 400 });
  }

  const subject = await prisma.subject.findUnique({
    where: { id: parsed.data.subjectId },
    include: { class: true, school: true },
  });
  if (!subject || subject.classId !== parsed.data.classId) {
    return NextResponse.json({ error: "Invalid class or subject selection" }, { status: 400 });
  }

  // Teachers can only publish for their assigned classes/subjects
  let teacherId = auth.session.teacherId;
  if (auth.session.role === Role.TEACHER) {
    if (!teacherId) return NextResponse.json({ error: "Teacher profile not found" }, { status: 403 });
    const isAssigned =
      subject.teacherId === teacherId || subject.class.classTeacherId === teacherId;
    if (!isAssigned) {
      return NextResponse.json(
        { error: "Teachers can only publish homework for their assigned classes and subjects" },
        { status: 403 }
      );
    }
  } else if (!teacherId) {
    const fallbackTeacher = await prisma.teacher.findFirst({
      where: { schoolId: subject.schoolId },
    });
    if (!fallbackTeacher) {
      return NextResponse.json({ error: "No teacher found for this school" }, { status: 400 });
    }
    teacherId = subject.teacherId || fallbackTeacher.id;
  }

  const homework = await prisma.homework.create({
    data: {
      schoolId: subject.schoolId,
      classId: parsed.data.classId,
      subjectId: parsed.data.subjectId,
      teacherId,
      title: parsed.data.title,
      description: parsed.data.description,
      dueDate: new Date(parsed.data.dueDate),
      notifyParents: parsed.data.notifyParents,
      attachments: parsed.data.attachments?.length
        ? { create: parsed.data.attachments }
        : undefined,
    },
    include: {
      class: true,
      subject: true,
      teacher: { include: { user: { select: { name: true } } } },
      attachments: true,
    },
  });

  let notificationsSent = 0;
  if (parsed.data.notifyParents) {
    const dueStr = new Date(parsed.data.dueDate).toISOString().slice(0, 10);
    const results = await broadcastToClassParents({
      schoolId: subject.schoolId,
      classId: subject.classId,
      category: "HOMEWORK",
      templateName: "daily_homework_alert",
      buildMessage: (studentName) =>
        `📚 ${subject.school.name}: New ${subject.name} homework for ${studentName} (${subject.class.name}-${subject.class.section}): "${parsed.data.title}". Due on ${dueStr}.`,
    });
    notificationsSent = results.filter((r) => r.success).length;
  }

  return NextResponse.json({ homework, notificationsSent }, { status: 201 });
}
