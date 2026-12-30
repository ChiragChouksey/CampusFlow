import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { Role } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { signSession, setSessionCookie } from "@/lib/auth";

const registerSchoolSchema = z.object({
  schoolName: z.string().min(3),
  logoUrl: z.string().optional(),
  schoolEmail: z.string().email(),
  phone: z.string().min(7),
  address: z.string().min(3),
  country: z.string().min(2).default("India"),
  state: z.string().min(2),
  city: z.string().min(2),
  board: z.string().min(2).default("CBSE"),
  schoolType: z.string().min(2).default("K-12"),
  adminName: z.string().min(2),
  adminEmail: z.string().email(),
  password: z.string().min(6),
});

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 48);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = registerSchoolSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please complete all required school registration fields.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const adminEmail = parsed.data.adminEmail.toLowerCase().trim();
    const existingUser = await prisma.user.findUnique({ where: { email: adminEmail } });
    if (existingUser) {
      return NextResponse.json(
        { error: "An administrator account with this email already exists." },
        { status: 409 }
      );
    }

    const baseSlug = slugify(parsed.data.schoolName) || "school";
    const uniqueSuffix = Math.random().toString(36).slice(2, 6);
    const existingSlug = await prisma.school.findUnique({ where: { slug: baseSlug } });
    const slug = existingSlug ? `${baseSlug}-${uniqueSuffix}` : baseSlug;
    const code = `${baseSlug.slice(0, 3).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;

    const passwordHash = await bcrypt.hash(parsed.data.password, 10);

    const school = await prisma.school.create({
      data: {
        name: parsed.data.schoolName.trim(),
        code,
        slug,
        logoUrl: parsed.data.logoUrl || null,
        email: parsed.data.schoolEmail.toLowerCase().trim(),
        phone: parsed.data.phone.trim(),
        address: parsed.data.address.trim(),
        country: parsed.data.country.trim(),
        state: parsed.data.state.trim(),
        city: parsed.data.city.trim(),
        board: parsed.data.board.trim(),
        schoolType: parsed.data.schoolType.trim(),
        onboardingCompleted: false,
        onboardingStep: 1,
      },
    });

    const adminUser = await prisma.user.create({
      data: {
        name: parsed.data.adminName.trim(),
        email: adminEmail,
        phone: parsed.data.phone.trim(),
        passwordHash,
        role: Role.SCHOOL_ADMIN,
        schoolId: school.id,
      },
    });

    const token = await signSession({
      userId: adminUser.id,
      email: adminUser.email,
      name: adminUser.name,
      role: adminUser.role,
      schoolId: school.id,
    });

    await setSessionCookie(token);

    return NextResponse.json(
      {
        school: {
          id: school.id,
          name: school.name,
          code: school.code,
          slug: school.slug,
        },
        admin: {
          id: adminUser.id,
          name: adminUser.name,
          email: adminUser.email,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("School registration error:", err);
    return NextResponse.json({ error: "Failed to register school tenant." }, { status: 500 });
  }
}
