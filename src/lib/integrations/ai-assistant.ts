import { prisma } from "@/lib/prisma";
import { Role } from "@prisma/client";

export interface AssistantContextParams {
  schoolId: string;
  userId?: string | null;
  role?: Role | null;
  question: string;
}

export function isLLMConfigured(): boolean {
  return Boolean(process.env.OPENAI_API_KEY);
}

export async function generateGroundedSchoolAnswer(params: AssistantContextParams): Promise<{
  answer: string;
  sources: string[];
  mode: "LLM" | "DEMO_DB_GROUNDED";
}> {
  const { schoolId, userId, role, question } = params;

  // Fetch verified school context from PostgreSQL
  const school = await prisma.school.findUnique({
    where: { id: schoolId },
  });

  if (!school) {
    return {
      answer: "School record not found. Please contact the school administration.",
      sources: [],
      mode: "DEMO_DB_GROUNDED",
    };
  }

  const [classes, notices, exams, ptms, events] = await Promise.all([
    prisma.class.findMany({
      where: { schoolId },
      select: { id: true, name: true, section: true, monthlyFee: true, annualFee: true },
      orderBy: { name: "asc" },
    }),
    prisma.notice.findMany({
      where: {
        schoolId,
        targetAudience: role === Role.TEACHER ? { in: ["ALL", "TEACHERS"] } : { in: ["ALL", "PARENTS"] },
      },
      orderBy: { publishedAt: "desc" },
      take: 5,
    }),
    prisma.examination.findMany({
      where: { schoolId, examDate: { gte: new Date(Date.now() - 7 * 86400000) } },
      include: { class: true, subject: true },
      orderBy: { examDate: "asc" },
      take: 6,
    }),
    prisma.pTMSchedule.findMany({
      where: { schoolId, ptmDate: { gte: new Date() } },
      include: { class: true },
      orderBy: { ptmDate: "asc" },
      take: 4,
    }),
    prisma.event.findMany({
      where: { schoolId, eventDate: { gte: new Date() } },
      orderBy: { eventDate: "asc" },
      take: 4,
    }),
  ]);

  // Parent-scoped children data
  let parentStudents: Array<{
    id: string;
    name: string;
    classId: string;
    className: string;
    attendanceRate: number;
    homeworks: Array<{ title: string; subject: string; dueDate: string }>;
    pendingFees: Array<{ title: string; balance: number; dueDate: string; status: string }>;
  }> = [];

  if (userId && role === Role.PARENT) {
    const parent = await prisma.parent.findUnique({
      where: { userId },
      include: {
        students: {
          include: {
            class: true,
            feeRecords: { where: { status: { in: ["PENDING", "PARTIAL", "OVERDUE"] } } },
          },
        },
      },
    });

    if (parent) {
      for (const st of parent.students) {
        const hw = await prisma.homework.findMany({
          where: { classId: st.classId, dueDate: { gte: new Date(Date.now() - 86400000) } },
          include: { subject: true },
          orderBy: { dueDate: "asc" },
          take: 5,
        });
        parentStudents.push({
          id: st.id,
          name: st.name,
          classId: st.classId,
          className: `${st.class.name}-${st.class.section}`,
          attendanceRate: st.attendanceRate,
          homeworks: hw.map((h) => ({
            title: h.title,
            subject: h.subject.name,
            dueDate: h.dueDate.toISOString().slice(0, 10),
          })),
          pendingFees: st.feeRecords.map((f) => ({
            title: f.title,
            balance: f.amount - f.paidAmount,
            dueDate: f.dueDate.toISOString().slice(0, 10),
            status: f.status,
          })),
        });
      }
    }
  } else {
    // General recent homework for non-parent or unauthenticated inquiry
    const recentHw = await prisma.homework.findMany({
      where: { schoolId },
      include: { class: true, subject: true },
      orderBy: { publishedAt: "desc" },
      take: 5,
    });
    if (recentHw.length > 0) {
      parentStudents = [
        {
          id: "general",
          name: "Recent School Homework",
          classId: "",
          className: "All Classes",
          attendanceRate: 0,
          homeworks: recentHw.map((h) => ({
            title: `${h.class.name}-${h.class.section}: ${h.title}`,
            subject: h.subject.name,
            dueDate: h.dueDate.toISOString().slice(0, 10),
          })),
          pendingFees: [],
        },
      ];
    }
  }

  const contextPayload = {
    school: {
      name: school.name,
      phone: school.phone,
      email: school.email,
      address: `${school.address}, ${school.city}, ${school.state}`,
      timings: school.timings,
      transportInfo: school.transportInfo,
      admissionProcess: school.admissionProcess,
      academicYear: school.academicYear,
    },
    feeStructureByClass: classes.map((c) => ({
      class: `${c.name}-${c.section}`,
      monthlyFeeINR: c.monthlyFee,
      annualFeeINR: c.annualFee,
    })),
    upcomingExams: exams.map((e) => ({
      title: e.title,
      class: `${e.class.name}-${e.class.section}`,
      subject: e.subject.name,
      date: e.examDate.toISOString().slice(0, 10),
      time: `${e.startTime} - ${e.endTime}`,
      room: e.room,
    })),
    upcomingPTM: ptms.map((p) => ({
      title: p.title,
      class: p.class ? `${p.class.name}-${p.class.section}` : "All Classes",
      date: p.ptmDate.toISOString().slice(0, 10),
      time: `${p.startTime} - ${p.endTime}`,
      venue: p.venue,
    })),
    upcomingEvents: events.map((ev) => ({
      title: ev.title,
      date: ev.eventDate.toISOString().slice(0, 10),
      venue: ev.venue,
    })),
    recentNotices: notices.map((n) => ({
      title: n.title,
      category: n.category,
      content: n.content,
    })),
    studentSpecificData: parentStudents,
  };

  // If OpenAI API key is configured, use LLM with strict grounding
  if (isLLMConfigured()) {
    try {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL || "gpt-4o-mini",
          temperature: 0.2,
          messages: [
            {
              role: "system",
              content: `You are the official AI School Assistant for ${school.name}. Answer ONLY using the verified JSON database context provided below. NEVER invent dates, fees, policies, or student data. If the answer is not in the context, politely direct the user to the school administration (${school.phone}, ${school.email}). Keep answers clear, concise, and helpful.\n\nVERIFIED_CONTEXT:\n${JSON.stringify(contextPayload)}`,
            },
            { role: "user", content: question },
          ],
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const content = data?.choices?.[0]?.message?.content;
        if (content) {
          return {
            answer: content,
            sources: ["Verified School Database", "LLM Grounded"],
            mode: "LLM",
          };
        }
      }
    } catch {
      // Fallback to deterministic DB grounded mode
    }
  }

  // Deterministic DB-Grounded Demo Mode
  const q = question.toLowerCase();
  const parts: string[] = [];
  const sources: string[] = [];

  if (q.includes("fee") || q.includes("tuition") || q.includes("payment") || q.includes("dues")) {
    sources.push("Classes Fee Structure");
    if (role === Role.PARENT && parentStudents.length > 0) {
      sources.push("Student FeeRecords");
      const feeLines = parentStudents.flatMap((s) =>
        s.pendingFees.length > 0
          ? s.pendingFees.map(
              (f) => `• **${s.name}** (${s.className}): ${f.title} — ₹${f.balance.toLocaleString()} due by ${f.dueDate} (${f.status})`
            )
          : [`• **${s.name}** (${s.className}): No pending fees!`]
      );
      parts.push(`**Your Pending Fee Status:**\n${feeLines.join("\n")}`);
    }
    const structLines = classes
      .slice(0, 6)
      .map((c) => `• ${c.name}-${c.section}: ₹${c.monthlyFee.toLocaleString()}/month (Annual: ₹${c.annualFee.toLocaleString()})`);
    parts.push(`**School Fee Structure (${school.academicYear}):**\n${structLines.join("\n")}`);
  }

  if (q.includes("admission") || q.includes("enroll") || q.includes("apply")) {
    sources.push("School Admission Policy");
    parts.push(
      `**Admission Process at ${school.name}:**\n${school.admissionProcess}\n\nYou can submit an online enquiry directly from the Admissions portal or contact ${school.email}.`
    );
  }

  if (q.includes("exam") || q.includes("test") || q.includes("schedule") || q.includes("timetable")) {
    sources.push("Examinations");
    if (exams.length > 0) {
      const examLines = exams.map(
        (e) =>
          `• **${e.title}** (${e.class.name}-${e.class.section}, ${e.subject.name}): ${e.examDate.toISOString().slice(0, 10)} | ${e.startTime} - ${e.endTime} (${e.room})`
      );
      parts.push(`**Upcoming & Recent Examinations:**\n${examLines.join("\n")}`);
    } else {
      parts.push("No upcoming examinations are currently scheduled in the system.");
    }
  }

  if (q.includes("homework") || q.includes("assignment") || q.includes("today")) {
    sources.push("Homework");
    const hwLines = parentStudents.flatMap((s) =>
      s.homeworks.map((h) => `• **${h.subject}**: ${h.title} (Due: ${h.dueDate})`)
    );
    if (hwLines.length > 0) {
      parts.push(`**Active Homework Assignments:**\n${hwLines.join("\n")}`);
    } else {
      parts.push("No active homework assignments found for your classes.");
    }
  }

  if (q.includes("ptm") || q.includes("meeting") || q.includes("parent-teacher")) {
    sources.push("PTMSchedules");
    if (ptms.length > 0) {
      const ptmLines = ptms.map(
        (p) =>
          `• **${p.title}**: ${p.ptmDate.toISOString().slice(0, 10)} (${p.startTime} - ${p.endTime}) at ${p.venue}`
      );
      parts.push(`**Upcoming PTM Schedules:**\n${ptmLines.join("\n")}`);
    } else {
      parts.push("No upcoming PTM is currently scheduled.");
    }
  }

  if (q.includes("timing") || q.includes("hours") || q.includes("open") || q.includes("time")) {
    sources.push("School Profile");
    parts.push(`**School Timings:**\n${school.timings}`);
  }

  if (q.includes("transport") || q.includes("bus") || q.includes("route")) {
    sources.push("School Transport");
    parts.push(`**Transport Facilities:**\n${school.transportInfo}`);
  }

  if (q.includes("event") || q.includes("holiday") || q.includes("notice")) {
    sources.push("Notices & Events");
    if (notices.length > 0) {
      parts.push(
        `**Latest Notices:**\n${notices.slice(0, 3).map((n) => `• [${n.category}] **${n.title}**: ${n.content}`).join("\n")}`
      );
    }
    if (events.length > 0) {
      parts.push(
        `**Upcoming Events:**\n${events.map((e) => `• **${e.title}** on ${e.eventDate.toISOString().slice(0, 10)} at ${e.venue}`).join("\n")}`
      );
    }
  }

  if (q.includes("contact") || q.includes("phone") || q.includes("email") || q.includes("address")) {
    sources.push("School Contact Info");
    parts.push(
      `**${school.name} Contact Details:**\n• Phone: ${school.phone}\n• Email: ${school.email}\n• Address: ${school.address}, ${school.city}, ${school.state}`
    );
  }

  if (parts.length === 0) {
    return {
      answer: `I couldn't find specific records matching "${question}" in the verified school database. Please contact **${school.name}** administration at **${school.phone}** or **${school.email}** for further assistance.\n\nYou can ask me about: school fees, admission process, examination schedules, today's homework, PTM dates, school timings, transport facilities, or upcoming events.`,
      sources: ["School Administration Directory"],
      mode: "DEMO_DB_GROUNDED",
    };
  }

  return {
    answer: parts.join("\n\n"),
    sources: Array.from(new Set(sources)),
    mode: "DEMO_DB_GROUNDED",
  };
}
