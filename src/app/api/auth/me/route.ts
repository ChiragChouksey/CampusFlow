import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ user: null }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      email: true,
      name: true,
      phone: true,
      role: true,
      schoolId: true,
      school: {
        select: { id: true, name: true, code: true, academicYear: true, phone: true, email: true },
      },
      teacherProfile: {
        select: { id: true, employeeId: true, specialization: true },
      },
      parentProfile: {
        select: { id: true, whatsappNumber: true, whatsappConsent: true },
      },
    },
  });

  if (!user) {
    return NextResponse.json({ user: null }, { status: 401 });
  }

  return NextResponse.json({ user });
}
