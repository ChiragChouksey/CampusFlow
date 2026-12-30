import { NextRequest, NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function GET() {
  const schools = await prisma.school.findMany({
    where: { isActive: true },
    include: {
      _count: {
        select: {
          students: true,
          teachers: true,
          classes: true,
          admissions: true,
        },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json({ schools });
}

const createSchoolSchema = z.object({
  name: z.string().min(3),
  code: z.string().min(2),
  tagline: z.string().optional(),
  address: z.string().min(3),
  city: z.string().min(2),
  state: z.string().min(2),
  phone: z.string().min(7),
  email: z.string().email(),
  adminName: z.string().min(2).optional(),
  adminEmail: z.string().email().optional(),
  adminPassword: z.string().min(6).optional(),
});

export async function POST(req: NextRequest) {
  const auth = await requireAuth([Role.SUPER_ADMIN]);
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const body = await req.json();
  const parsed = createSchoolSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid school data", details: parsed.error.flatten() }, { status: 400 });
  }

  const school = await prisma.school.create({
    data: {
      name: parsed.data.name,
      code: parsed.data.code.toUpperCase(),
      tagline: parsed.data.tagline,
      address: parsed.data.address,
      city: parsed.data.city,
      state: parsed.data.state,
      phone: parsed.data.phone,
      email: parsed.data.email,
    },
  });

  if (parsed.data.adminEmail && parsed.data.adminName) {
    const hash = await bcrypt.hash(parsed.data.adminPassword || "Demo@1234", 10);
    await prisma.user.create({
      data: {
        name: parsed.data.adminName,
        email: parsed.data.adminEmail.toLowerCase(),
        passwordHash: hash,
        role: Role.SCHOOL_ADMIN,
        schoolId: school.id,
      },
    });
  }

  return NextResponse.json({ school }, { status: 201 });
}
