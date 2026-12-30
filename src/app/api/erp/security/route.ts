import { NextRequest, NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function GET() {
  const auth = await requireAuth([Role.SUPER_ADMIN, Role.SCHOOL_ADMIN, Role.TEACHER]);
  if (auth.error || !auth.session) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const where = auth.session.schoolId ? { schoolId: auth.session.schoolId } : {};

  const [visitors, gatepasses] = await Promise.all([
    prisma.visitorLog.findMany({ where, orderBy: { checkInAt: "desc" }, take: 30 }),
    prisma.gatepass.findMany({
      where,
      include: { student: { select: { name: true, class: { select: { name: true, section: true } } } } },
      orderBy: { issuedAt: "desc" },
      take: 30,
    }),
  ]);

  return NextResponse.json({ visitors, gatepasses });
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth([Role.SUPER_ADMIN, Role.SCHOOL_ADMIN, Role.TEACHER]);
  if (auth.error || !auth.session) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const schoolId = auth.session.schoolId || (await prisma.school.findFirst())?.id;
  if (!schoolId) return NextResponse.json({ error: "No school context" }, { status: 400 });

  const body = await req.json();
  if (body.type === "VISITOR") {
    const visitor = await prisma.visitorLog.create({
      data: {
        schoolId,
        visitorName: body.visitorName,
        phone: body.phone,
        purpose: body.purpose,
        whomToMeet: body.whomToMeet,
        badgeNumber: `VIS-${Math.floor(100 + Math.random() * 900)}`,
      },
    });
    return NextResponse.json({ visitor }, { status: 201 });
  }

  if (body.type === "GATEPASS") {
    const gatepass = await prisma.gatepass.create({
      data: {
        schoolId,
        studentId: body.studentId,
        pickupPerson: body.pickupPerson,
        relation: body.relation,
        reason: body.reason,
        approvedBy: auth.session.name,
      },
    });
    return NextResponse.json({ gatepass }, { status: 201 });
  }

  return NextResponse.json({ error: "Invalid security action" }, { status: 400 });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAuth([Role.SUPER_ADMIN, Role.SCHOOL_ADMIN]);
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { visitorId } = await req.json();
  const visitor = await prisma.visitorLog.update({
    where: { id: visitorId },
    data: { checkOutAt: new Date() },
  });
  return NextResponse.json({ visitor });
}
