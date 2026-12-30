import { NextRequest, NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function GET() {
  const auth = await requireAuth([Role.SUPER_ADMIN, Role.SCHOOL_ADMIN, Role.TEACHER, Role.PARENT, Role.STUDENT]);
  if (auth.error || !auth.session) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const where = auth.session.schoolId ? { schoolId: auth.session.schoolId } : {};

  const [vehicles, routes, allocations] = await Promise.all([
    prisma.vehicle.findMany({ where, orderBy: { busNumber: "asc" } }),
    prisma.transportRoute.findMany({
      where,
      include: { vehicle: true, _count: { select: { allocations: true } } },
      orderBy: { routeName: "asc" },
    }),
    prisma.studentTransport.findMany({
      where: { route: where },
      include: {
        student: { select: { id: true, name: true, class: { select: { name: true, section: true } } } },
        route: { select: { routeName: true, vehicle: { select: { busNumber: true } } } },
      },
    }),
  ]);

  return NextResponse.json({ vehicles, routes, allocations });
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth([Role.SUPER_ADMIN, Role.SCHOOL_ADMIN]);
  if (auth.error || !auth.session) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const schoolId = auth.session.schoolId || (await prisma.school.findFirst())?.id;
  if (!schoolId) return NextResponse.json({ error: "No school context" }, { status: 400 });

  const body = await req.json();
  if (body.type === "VEHICLE") {
    const vehicle = await prisma.vehicle.create({
      data: {
        schoolId,
        busNumber: body.busNumber,
        plateNumber: body.plateNumber,
        capacity: Number(body.capacity || 40),
        driverName: body.driverName,
        driverPhone: body.driverPhone,
      },
    });
    return NextResponse.json({ vehicle }, { status: 201 });
  }

  if (body.type === "ROUTE") {
    const route = await prisma.transportRoute.create({
      data: {
        schoolId,
        vehicleId: body.vehicleId || null,
        routeName: body.routeName,
        stops: body.stops,
        monthlyFee: Number(body.monthlyFee || 2200),
      },
    });
    return NextResponse.json({ route }, { status: 201 });
  }

  if (body.type === "ALLOCATE") {
    const allocation = await prisma.studentTransport.upsert({
      where: { studentId: body.studentId },
      update: { routeId: body.routeId, stopName: body.stopName },
      create: { studentId: body.studentId, routeId: body.routeId, stopName: body.stopName },
    });
    return NextResponse.json({ allocation }, { status: 201 });
  }

  return NextResponse.json({ error: "Invalid transport action" }, { status: 400 });
}
