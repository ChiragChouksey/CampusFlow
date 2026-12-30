import { NextRequest, NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function GET() {
  const auth = await requireAuth();
  if (auth.error || !auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const schoolId = auth.session.schoolId || (await prisma.school.findFirst())?.id;
  const school = schoolId ? await prisma.school.findUnique({ where: { id: schoolId } }) : null;

  let parentConsent: boolean | null = null;
  if (auth.session.parentId) {
    const parent = await prisma.parent.findUnique({
      where: { id: auth.session.parentId },
      select: { whatsappConsent: true },
    });
    parentConsent = parent?.whatsappConsent ?? true;
  }

  return NextResponse.json({ school, parentConsent });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAuth();
  if (auth.error || !auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await req.json();

  if (auth.session.role === Role.PARENT && auth.session.parentId && typeof body.whatsappConsent === "boolean") {
    const updated = await prisma.parent.update({
      where: { id: auth.session.parentId },
      data: { whatsappConsent: body.whatsappConsent },
    });
    return NextResponse.json({ whatsappConsent: updated.whatsappConsent });
  }

  if (auth.session.role === Role.SCHOOL_ADMIN || auth.session.role === Role.SUPER_ADMIN) {
    const schoolId = body.schoolId || auth.session.schoolId;
    if (!schoolId) return NextResponse.json({ error: "No schoolId" }, { status: 400 });

    const school = await prisma.school.update({
      where: { id: schoolId },
      data: {
        timings: body.timings,
        transportInfo: body.transportInfo,
        admissionProcess: body.admissionProcess,
        phone: body.phone,
        email: body.email,
      },
    });
    return NextResponse.json({ school });
  }

  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
}
