import { NextRequest, NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const auth = await requireAuth();
  if (auth.error || !auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { session } = auth;
  const requestedSchoolId = req.nextUrl.searchParams.get("schoolId");
  const schoolId =
    session.role === Role.SUPER_ADMIN
      ? requestedSchoolId || undefined
      : session.schoolId || undefined;

  const schoolWhere = schoolId ? { schoolId } : {};

  // Student-specific dashboard data
  if (session.role === Role.STUDENT && session.studentId) {
    const student = await prisma.student.findUnique({
      where: { id: session.studentId },
      include: {
        class: true,
        feeRecords: true,
        marks: {
          where: { examination: { resultsPublished: true } },
          include: { examination: { include: { subject: true } } },
        },
      },
    });
    if (!student) return NextResponse.json({ role: session.role, kpis: {} });

    const [homeworks, upcomingExams, notices] = await Promise.all([
      prisma.homework.findMany({
        where: { classId: student.classId },
        include: { subject: true, class: true, attachments: true },
        orderBy: { dueDate: "asc" },
        take: 8,
      }),
      prisma.examination.findMany({
        where: { classId: student.classId, examDate: { gte: new Date() } },
        include: { subject: true, class: true },
        orderBy: { examDate: "asc" },
        take: 6,
      }),
      prisma.notice.findMany({
        where: { ...schoolWhere, targetAudience: { in: ["ALL", "PARENTS"] } },
        orderBy: { publishedAt: "desc" },
        take: 5,
      }),
    ]);

    return NextResponse.json({
      role: session.role,
      kpis: {
        attendanceRate: student.attendanceRate,
        activeHomeworks: homeworks.length,
        upcomingExams: upcomingExams.length,
        publishedResults: student.marks.length,
      },
      student,
      homeworks,
      upcomingExams,
      notices,
    });
  }

  // Parent-specific dashboard data
  if (session.role === Role.PARENT && session.parentId) {
    const children = await prisma.student.findMany({
      where: { parentId: session.parentId },
      include: {
        class: true,
        feeRecords: true,
        marks: {
          where: { examination: { resultsPublished: true } },
          include: { examination: { include: { subject: true } } },
        },
      },
    });

    const classIds = children.map((c) => c.classId);

    const [homeworks, upcomingExams, notices, events, ptms, notifications] =
      await Promise.all([
        prisma.homework.findMany({
          where: { classId: { in: classIds } },
          include: { subject: true, class: true, attachments: true },
          orderBy: { dueDate: "asc" },
          take: 8,
        }),
        prisma.examination.findMany({
          where: { classId: { in: classIds }, examDate: { gte: new Date() } },
          include: { subject: true, class: true },
          orderBy: { examDate: "asc" },
          take: 6,
        }),
        prisma.notice.findMany({
          where: {
            ...schoolWhere,
            targetAudience: { in: ["ALL", "PARENTS"] },
          },
          orderBy: { publishedAt: "desc" },
          take: 5,
        }),
        prisma.event.findMany({
          where: { ...schoolWhere, eventDate: { gte: new Date() } },
          orderBy: { eventDate: "asc" },
          take: 4,
        }),
        prisma.pTMSchedule.findMany({
          where: {
            ...schoolWhere,
            OR: [{ classId: { in: classIds } }, { classId: null }],
            ptmDate: { gte: new Date() },
          },
          include: { class: true },
          orderBy: { ptmDate: "asc" },
          take: 4,
        }),
        prisma.notification.findMany({
          where: { recipientId: session.userId },
          orderBy: { createdAt: "desc" },
          take: 6,
        }),
      ]);

    const pendingFeeAmount = children.reduce(
      (sum, c) =>
        sum +
        c.feeRecords
          .filter((f) => f.status !== "PAID")
          .reduce((s, f) => s + (f.amount - f.paidAmount), 0),
      0
    );

    return NextResponse.json({
      role: session.role,
      kpis: {
        childrenCount: children.length,
        activeHomeworks: homeworks.length,
        upcomingExams: upcomingExams.length,
        pendingFeeAmount,
      },
      children,
      homeworks,
      upcomingExams,
      notices,
      events,
      ptms,
      notifications,
    });
  }

  // Admin / Super Admin / Teacher Dashboard
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const [
    totalStudents,
    totalTeachers,
    totalAdmissions,
    feeRecords,
    todaysHomeworkCount,
    upcomingExamsCount,
    recentNotifications,
    recentAdmissions,
    classes,
    attendanceRecords,
    whatsappMessages,
    allSchoolsCount,
  ] = await Promise.all([
    prisma.student.count({ where: { ...schoolWhere, isActive: true } }),
    prisma.teacher.count({ where: schoolWhere }),
    prisma.admission.count({ where: schoolWhere }),
    prisma.feeRecord.findMany({
      where: schoolWhere,
      select: { amount: true, paidAmount: true, status: true, createdAt: true },
    }),
    prisma.homework.count({
      where: { ...schoolWhere, publishedAt: { gte: todayStart } },
    }),
    prisma.examination.count({
      where: { ...schoolWhere, examDate: { gte: new Date() } },
    }),
    prisma.notification.findMany({
      where: schoolWhere,
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
    prisma.admission.findMany({
      where: schoolWhere,
      include: { applyingClass: { select: { name: true, section: true } } },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.class.findMany({
      where: schoolWhere,
      include: { _count: { select: { students: true } } },
      orderBy: { name: "asc" },
    }),
    prisma.attendanceRecord.findMany({
      where: schoolWhere,
      orderBy: { date: "asc" },
      take: 30,
    }),
    prisma.whatsAppMessage.findMany({
      where: schoolWhere,
      select: { category: true, status: true, createdAt: true },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    prisma.school.count({ where: { isActive: true } }),
  ]);

  const pendingFeesAmount = feeRecords
    .filter((f) => f.status !== "PAID")
    .reduce((sum, f) => sum + (f.amount - f.paidAmount), 0);
  const collectedFeesAmount = feeRecords.reduce((sum, f) => sum + f.paidAmount, 0);

  // Chart 1: Student enrollment by class
  const enrollmentChart = classes.map((c) => ({
    label: `${c.name}-${c.section}`,
    students: c._count.students,
  }));

  // Chart 2: Fee collection breakdown
  const feeBreakdown = {
    collected: collectedFeesAmount,
    pending: feeRecords
      .filter((f) => f.status === "PENDING" || f.status === "PARTIAL")
      .reduce((s, f) => s + (f.amount - f.paidAmount), 0),
    overdue: feeRecords
      .filter((f) => f.status === "OVERDUE")
      .reduce((s, f) => s + (f.amount - f.paidAmount), 0),
  };

  // Chart 3: Attendance statistics by day
  const attendanceMap = new Map<string, { present: number; absent: number; late: number }>();
  for (const r of attendanceRecords) {
    const day = r.date.toISOString().slice(5, 10);
    const cur = attendanceMap.get(day) || { present: 0, absent: 0, late: 0 };
    cur.present += r.presentCount;
    cur.absent += r.absentCount;
    cur.late += r.lateCount;
    attendanceMap.set(day, cur);
  }
  const attendanceChart = Array.from(attendanceMap.entries()).map(([date, vals]) => ({
    date,
    ...vals,
  }));

  // Chart 4: Communication activity by category
  const commMap = new Map<string, number>();
  for (const m of whatsappMessages) {
    commMap.set(m.category, (commMap.get(m.category) || 0) + 1);
  }
  const communicationChart = Array.from(commMap.entries()).map(([category, count]) => ({
    category,
    count,
  }));

  // Chart 5: Admission funnel
  const admissionsAll = await prisma.admission.groupBy({
    by: ["status"],
    where: schoolWhere,
    _count: { status: true },
  });
  const admissionFunnel = admissionsAll.map((a) => ({
    status: a.status,
    count: a._count.status,
  }));

  return NextResponse.json({
    role: session.role,
    kpis: {
      totalStudents,
      totalTeachers,
      totalAdmissions,
      pendingFeesAmount,
      collectedFeesAmount,
      todaysHomeworkCount,
      upcomingExamsCount,
      totalSchools: allSchoolsCount,
    },
    charts: {
      enrollmentChart,
      feeBreakdown,
      attendanceChart,
      communicationChart,
      admissionFunnel,
    },
    recentNotifications,
    recentAdmissions,
  });
}
