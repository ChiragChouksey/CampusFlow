import { NextRequest, NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

function computeGrade(marks: number, maxMarks: number): string {
  const pct = (marks / maxMarks) * 100;
  if (pct >= 90) return "A+";
  if (pct >= 80) return "A";
  if (pct >= 70) return "B+";
  if (pct >= 60) return "B";
  if (pct >= 50) return "C";
  if (pct >= 35) return "D";
  return "F";
}

export async function GET(req: NextRequest) {
  const auth = await requireAuth();
  if (auth.error || !auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const { session } = auth;
  const examinationId = req.nextUrl.searchParams.get("examinationId") || undefined;

  let where: Record<string, unknown> = {};
  if (examinationId) where.examinationId = examinationId;

  if (session.role === Role.STUDENT && session.studentId) {
    where = {
      ...where,
      studentId: session.studentId,
      examination: { resultsPublished: true },
    };
  } else if (session.role === Role.PARENT && session.parentId) {
    const children = await prisma.student.findMany({
      where: { parentId: session.parentId },
      select: { id: true },
    });
    where = {
      ...where,
      studentId: { in: children.map((c) => c.id) },
      examination: { resultsPublished: true },
    };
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
      ...where,
      examination: { classId: { in: assigned.map((c) => c.id) } },
    };
  } else if (session.schoolId) {
    where = { ...where, examination: { schoolId: session.schoolId } };
  }

  const marks = await prisma.mark.findMany({
    where,
    include: {
      student: { include: { class: true } },
      examination: { include: { subject: true, class: true } },
      enteredBy: { include: { user: { select: { name: true } } } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ marks });
}

const enterMarkSchema = z.object({
  examinationId: z.string().min(1),
  entries: z.array(
    z.object({
      studentId: z.string().min(1),
      marksObtained: z.number().min(0),
      remarks: z.string().optional(),
    })
  ),
});

export async function POST(req: NextRequest) {
  const auth = await requireAuth([Role.SUPER_ADMIN, Role.SCHOOL_ADMIN, Role.TEACHER]);
  if (auth.error || !auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await req.json();
  const parsed = enterMarkSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid marks payload" }, { status: 400 });
  }

  const exam = await prisma.examination.findUnique({
    where: { id: parsed.data.examinationId },
  });
  if (!exam) return NextResponse.json({ error: "Examination not found" }, { status: 404 });

  const results = [];
  for (const entry of parsed.data.entries) {
    const capped = Math.min(entry.marksObtained, exam.maxMarks);
    const grade = computeGrade(capped, exam.maxMarks);
    const saved = await prisma.mark.upsert({
      where: {
        examinationId_studentId: {
          examinationId: exam.id,
          studentId: entry.studentId,
        },
      },
      update: {
        marksObtained: capped,
        grade,
        remarks: entry.remarks || null,
        enteredById: auth.session.teacherId,
      },
      create: {
        examinationId: exam.id,
        studentId: entry.studentId,
        marksObtained: capped,
        grade,
        remarks: entry.remarks || null,
        enteredById: auth.session.teacherId,
      },
    });
    results.push(saved);
  }

  return NextResponse.json({ count: results.length, marks: results }, { status: 201 });
}
