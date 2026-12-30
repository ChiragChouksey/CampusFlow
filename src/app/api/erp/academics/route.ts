import { NextRequest, NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function GET() {
  const auth = await requireAuth();
  if (auth.error || !auth.session) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const where = auth.session.schoolId ? { schoolId: auth.session.schoolId } : {};

  const [timetable, lessonPlans] = await Promise.all([
    prisma.timetableSlot.findMany({ where, orderBy: [{ dayOfWeek: "asc" }, { periodTime: "asc" }] }),
    prisma.lessonPlan.findMany({ where, orderBy: { plannedDate: "asc" } }),
  ]);

  return NextResponse.json({ timetable, lessonPlans });
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth([Role.SUPER_ADMIN, Role.SCHOOL_ADMIN, Role.TEACHER]);
  if (auth.error || !auth.session) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const schoolId = auth.session.schoolId || (await prisma.school.findFirst())?.id;
  if (!schoolId) return NextResponse.json({ error: "No school context" }, { status: 400 });

  const body = await req.json();
  if (body.type === "TIMETABLE") {
    const slot = await prisma.timetableSlot.create({
      data: {
        schoolId,
        className: body.className,
        dayOfWeek: body.dayOfWeek,
        periodTime: body.periodTime,
        subjectName: body.subjectName,
        teacherName: body.teacherName,
        room: body.room || "Room 101",
      },
    });
    return NextResponse.json({ slot }, { status: 201 });
  }

  if (body.type === "LESSON") {
    const plan = await prisma.lessonPlan.create({
      data: {
        schoolId,
        className: body.className,
        subjectName: body.subjectName,
        teacherName: body.teacherName || auth.session.name,
        topic: body.topic,
        objectives: body.objectives,
        plannedDate: new Date(body.plannedDate || Date.now()),
      },
    });
    return NextResponse.json({ plan }, { status: 201 });
  }

  return NextResponse.json({ error: "Invalid academics action" }, { status: 400 });
}
