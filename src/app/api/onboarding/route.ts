import { NextRequest, NextResponse } from "next/server";
import { Role } from "@prisma/client";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function GET() {
  const auth = await requireAuth([Role.SCHOOL_ADMIN, Role.SUPER_ADMIN]);
  if (auth.error || !auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const schoolId = auth.session.schoolId || (await prisma.school.findFirst())?.id;
  if (!schoolId) return NextResponse.json({ error: "No school found" }, { status: 404 });

  const school = await prisma.school.findUnique({
    where: { id: schoolId },
    select: {
      id: true,
      name: true,
      code: true,
      slug: true,
      logoUrl: true,
      primaryColor: true,
      tagline: true,
      academicYear: true,
      board: true,
      schoolType: true,
      timings: true,
      transportInfo: true,
      admissionProcess: true,
      onboardingCompleted: true,
      onboardingStep: true,
      onboardingData: true,
    },
  });

  return NextResponse.json({ school });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAuth([Role.SCHOOL_ADMIN, Role.SUPER_ADMIN]);
  if (auth.error || !auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const schoolId = auth.session.schoolId;
  if (!schoolId) return NextResponse.json({ error: "No school tenant linked" }, { status: 400 });

  const body = await req.json();
  const {
    step,
    completed,
    onboardingData,
    profile,
    classesToCreate,
    subjectsToCreate,
    teachersToCreate,
    branding,
  } = body;

  const existing = await prisma.school.findUnique({ where: { id: schoolId } });
  if (!existing) return NextResponse.json({ error: "School not found" }, { status: 404 });

  const mergedData = {
    ...((existing.onboardingData as Record<string, unknown>) || {}),
    ...(onboardingData || {}),
  };

  // Provision classes if provided in Step 3 / 5
  if (Array.isArray(classesToCreate)) {
    for (const c of classesToCreate) {
      if (!c.name) continue;
      await prisma.class.upsert({
        where: {
          schoolId_name_section_academicYear: {
            schoolId,
            name: c.name,
            section: c.section || "A",
            academicYear: profile?.academicYear || existing.academicYear,
          },
        },
        update: {
          monthlyFee: Number(c.monthlyFee || 5000),
          annualFee: Number(c.annualFee || 15000),
        },
        create: {
          schoolId,
          name: c.name,
          section: c.section || "A",
          academicYear: profile?.academicYear || existing.academicYear,
          monthlyFee: Number(c.monthlyFee || 5000),
          annualFee: Number(c.annualFee || 15000),
        },
      });
    }
  }

  // Provision subjects if provided in Step 4
  if (Array.isArray(subjectsToCreate)) {
    const firstClass = await prisma.class.findFirst({ where: { schoolId } });
    if (firstClass) {
      for (const s of subjectsToCreate) {
        if (!s.name || !s.code) continue;
        await prisma.subject.upsert({
          where: { classId_code: { classId: firstClass.id, code: s.code.toUpperCase() } },
          update: { name: s.name },
          create: {
            schoolId,
            classId: firstClass.id,
            name: s.name,
            code: s.code.toUpperCase(),
          },
        });
      }
    }
  }

  // Provision teachers if provided in Step 6
  if (Array.isArray(teachersToCreate)) {
    const defaultHash = await bcrypt.hash("Demo@1234", 10);
    for (const t of teachersToCreate) {
      if (!t.email || !t.name) continue;
      const email = t.email.toLowerCase().trim();
      const exists = await prisma.user.findUnique({ where: { email } });
      if (!exists) {
        await prisma.user.create({
          data: {
            name: t.name,
            email,
            phone: t.phone || null,
            passwordHash: defaultHash,
            role: Role.TEACHER,
            schoolId,
            teacherProfile: {
              create: {
                schoolId,
                employeeId: `TCH-${Math.floor(100 + Math.random() * 900)}`,
                specialization: t.specialization || "Faculty",
                phone: t.phone || null,
              },
            },
          },
        });
      }
    }
  }

  const updated = await prisma.school.update({
    where: { id: schoolId },
    data: {
      onboardingStep: typeof step === "number" ? step : existing.onboardingStep,
      onboardingCompleted: typeof completed === "boolean" ? completed : existing.onboardingCompleted,
      onboardingData: mergedData,
      tagline: profile?.tagline ?? existing.tagline,
      academicYear: profile?.academicYear ?? existing.academicYear,
      timings: profile?.timings ?? existing.timings,
      primaryColor: branding?.primaryColor ?? existing.primaryColor,
      logoUrl: branding?.logoUrl ?? existing.logoUrl,
    },
  });

  return NextResponse.json({ school: updated });
}
