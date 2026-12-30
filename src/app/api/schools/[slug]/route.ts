import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const school = await prisma.school.findUnique({
    where: { slug },
    select: {
      id: true,
      name: true,
      code: true,
      slug: true,
      logoUrl: true,
      primaryColor: true,
      tagline: true,
      address: true,
      city: true,
      state: true,
      country: true,
      board: true,
      schoolType: true,
      phone: true,
      email: true,
      website: true,
      timings: true,
      transportInfo: true,
      admissionProcess: true,
      academicYear: true,
      classes: {
        select: { id: true, name: true, section: true, monthlyFee: true },
        orderBy: { name: "asc" },
      },
    },
  });

  if (!school) {
    return NextResponse.json({ error: "School not found" }, { status: 404 });
  }

  return NextResponse.json({ school });
}
