import { NextRequest, NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const auth = await requireAuth();
  if (auth.error || !auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const { session } = auth;
  const classId = req.nextUrl.searchParams.get("classId") || undefined;

  // Parent: strictly only their own children
  if (session.role === Role.PARENT) {
    if (!session.parentId) return NextResponse.json({ students: [] });
    const students = await prisma.student.findMany({
      where: { parentId: session.parentId },
      include: {
        class: true,
        parent: { include: { user: { select: { name: true, email: true, phone: true } } } },
      },
      orderBy: { name: "asc" },
    });
    return NextResponse.json({ students });
  }

  // Teacher: only students in their assigned classes/subjects
  if (session.role === Role.TEACHER) {
    if (!session.teacherId) return NextResponse.json({ students: [] });
    const assignedClasses = await prisma.class.findMany({
      where: {
        OR: [
          { classTeacherId: session.teacherId },
          { subjects: { some: { teacherId: session.teacherId } } },
        ],
      },
      select: { id: true },
    });
    const classIds = assignedClasses.map((c) => c.id);
    const students = await prisma.student.findMany({
      where: {
        classId: classId && classIds.includes(classId) ? classId : { in: classIds },
      },
      include: {
        class: true,
        parent: { include: { user: { select: { name: true, email: true, phone: true } } } },
      },
      orderBy: { name: "asc" },
    });
    return NextResponse.json({ students });
  }

  // School Admin / Super Admin
  const where: Record<string, unknown> = {};
  if (session.role === Role.SCHOOL_ADMIN && session.schoolId) {
    where.schoolId = session.schoolId;
  }
  if (classId) where.classId = classId;

  const students = await prisma.student.findMany({
    where,
    include: {
      class: true,
      school: { select: { name: true } },
      parent: { include: { user: { select: { name: true, email: true, phone: true } } } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ students });
}

const createStudentSchema = z.object({
  name: z.string().min(2),
  classId: z.string().min(1),
  rollNumber: z.string().min(1),
  admissionNumber: z.string().min(2),
  gender: z.string().optional(),
  bloodGroup: z.string().optional(),
  parentName: z.string().min(2),
  parentEmail: z.string().email(),
  parentPhone: z.string().min(7),
});

export async function POST(req: NextRequest) {
  const auth = await requireAuth([Role.SUPER_ADMIN, Role.SCHOOL_ADMIN]);
  if (auth.error || !auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await req.json();
  const parsed = createStudentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid student details", details: parsed.error.flatten() }, { status: 400 });
  }

  const targetClass = await prisma.class.findUnique({ where: { id: parsed.data.classId } });
  if (!targetClass) {
    return NextResponse.json({ error: "Class not found" }, { status: 404 });
  }

  const schoolId = targetClass.schoolId;
  if (auth.session.role === Role.SCHOOL_ADMIN && auth.session.schoolId !== schoolId) {
    return NextResponse.json({ error: "Forbidden for this school" }, { status: 403 });
  }

  // Find or create parent user
  let parentProfile = await prisma.parent.findFirst({
    where: { user: { email: parsed.data.parentEmail.toLowerCase() } },
  });

  if (!parentProfile) {
    const hash = await bcrypt.hash("Demo@1234", 10);
    const parentUser = await prisma.user.create({
      data: {
        name: parsed.data.parentName,
        email: parsed.data.parentEmail.toLowerCase(),
        phone: parsed.data.parentPhone,
        passwordHash: hash,
        role: Role.PARENT,
        schoolId,
        parentProfile: {
          create: {
            schoolId,
            whatsappNumber: parsed.data.parentPhone.replace(/\s+/g, ""),
            whatsappConsent: true,
          },
        },
      },
      include: { parentProfile: true },
    });
    parentProfile = parentUser.parentProfile!;
  }

  const student = await prisma.student.create({
    data: {
      schoolId,
      classId: targetClass.id,
      parentId: parentProfile.id,
      name: parsed.data.name,
      rollNumber: parsed.data.rollNumber,
      admissionNumber: parsed.data.admissionNumber,
      gender: parsed.data.gender || "Other",
      bloodGroup: parsed.data.bloodGroup || "O+",
    },
    include: {
      class: true,
      parent: { include: { user: { select: { name: true, email: true, phone: true } } } },
    },
  });

  return NextResponse.json({ student }, { status: 201 });
}
