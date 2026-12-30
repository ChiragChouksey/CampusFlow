import { NextRequest, NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth, getSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const session = await getSession();
  const schoolIdParam = req.nextUrl.searchParams.get("schoolId");

  let where: Record<string, unknown> = {};
  if (session?.role === Role.TEACHER && session.userId) {
    const teacher = await prisma.teacher.findUnique({ where: { userId: session.userId } });
    if (teacher) {
      where = {
        OR: [
          { classTeacherId: teacher.id },
          { subjects: { some: { teacherId: teacher.id } } },
        ],
      };
    }
  } else if (session?.schoolId) {
    where = { schoolId: session.schoolId };
  } else if (schoolIdParam) {
    where = { schoolId: schoolIdParam };
  }

  const classes = await prisma.class.findMany({
    where,
    include: {
      classTeacher: { include: { user: { select: { name: true } } } },
      subjects: {
        include: { teacher: { include: { user: { select: { name: true } } } } },
      },
      _count: { select: { students: true } },
    },
    orderBy: [{ name: "asc" }, { section: "asc" }],
  });

  return NextResponse.json({ classes });
}

const createClassOrSubjectSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("CLASS"),
    name: z.string().min(2),
    section: z.string().min(1).default("A"),
    monthlyFee: z.number().positive().default(5000),
    annualFee: z.number().positive().default(15000),
    classTeacherId: z.string().optional(),
  }),
  z.object({
    type: z.literal("SUBJECT"),
    classId: z.string().min(1),
    name: z.string().min(2),
    code: z.string().min(2),
    teacherId: z.string().optional(),
  }),
]);

export async function POST(req: NextRequest) {
  const auth = await requireAuth([Role.SUPER_ADMIN, Role.SCHOOL_ADMIN]);
  if (auth.error || !auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await req.json();
  const parsed = createClassOrSubjectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload", details: parsed.error.flatten() }, { status: 400 });
  }

  const schoolId =
    auth.session.schoolId || (await prisma.school.findFirst())?.id;
  if (!schoolId) {
    return NextResponse.json({ error: "No school context" }, { status: 400 });
  }

  if (parsed.data.type === "CLASS") {
    const created = await prisma.class.create({
      data: {
        schoolId,
        name: parsed.data.name,
        section: parsed.data.section,
        monthlyFee: parsed.data.monthlyFee,
        annualFee: parsed.data.annualFee,
        classTeacherId: parsed.data.classTeacherId || null,
      },
    });
    return NextResponse.json({ class: created }, { status: 201 });
  }

  const cls = await prisma.class.findUnique({ where: { id: parsed.data.classId } });
  if (!cls) return NextResponse.json({ error: "Class not found" }, { status: 404 });

  const subject = await prisma.subject.create({
    data: {
      schoolId: cls.schoolId,
      classId: cls.id,
      name: parsed.data.name,
      code: parsed.data.code.toUpperCase(),
      teacherId: parsed.data.teacherId || null,
    },
  });

  return NextResponse.json({ subject }, { status: 201 });
}
