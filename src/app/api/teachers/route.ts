import { NextRequest, NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function GET() {
  const auth = await requireAuth([Role.SUPER_ADMIN, Role.SCHOOL_ADMIN, Role.TEACHER]);
  if (auth.error || !auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const where =
    auth.session.role === Role.SUPER_ADMIN
      ? {}
      : { schoolId: auth.session.schoolId ?? undefined };

  const teachers = await prisma.teacher.findMany({
    where,
    include: {
      user: { select: { id: true, name: true, email: true, phone: true, isActive: true } },
      assignedClasses: { select: { id: true, name: true, section: true } },
      subjects: { select: { id: true, name: true, code: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ teachers });
}

const createTeacherSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(7),
  employeeId: z.string().min(2),
  qualification: z.string().optional(),
  specialization: z.string().optional(),
  password: z.string().min(6).optional(),
});

export async function POST(req: NextRequest) {
  const auth = await requireAuth([Role.SUPER_ADMIN, Role.SCHOOL_ADMIN]);
  if (auth.error || !auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await req.json();
  const parsed = createTeacherSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid teacher data", details: parsed.error.flatten() }, { status: 400 });
  }

  let schoolId = auth.session.schoolId;
  if (!schoolId) {
    const firstSchool = await prisma.school.findFirst();
    schoolId = firstSchool?.id ?? null;
  }
  if (!schoolId) {
    return NextResponse.json({ error: "No school found" }, { status: 400 });
  }

  const existing = await prisma.user.findUnique({ where: { email: parsed.data.email.toLowerCase() } });
  if (existing) {
    return NextResponse.json({ error: "Email already registered" }, { status: 409 });
  }

  const passwordHash = await bcrypt.hash(parsed.data.password || "Demo@1234", 10);

  const user = await prisma.user.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email.toLowerCase(),
      phone: parsed.data.phone,
      passwordHash,
      role: Role.TEACHER,
      schoolId,
      teacherProfile: {
        create: {
          schoolId,
          employeeId: parsed.data.employeeId,
          qualification: parsed.data.qualification,
          specialization: parsed.data.specialization,
          phone: parsed.data.phone,
        },
      },
    },
    include: {
      teacherProfile: {
        include: {
          user: { select: { id: true, name: true, email: true, phone: true, isActive: true } },
          assignedClasses: true,
          subjects: true,
        },
      },
    },
  });

  return NextResponse.json({ teacher: user.teacherProfile }, { status: 201 });
}
