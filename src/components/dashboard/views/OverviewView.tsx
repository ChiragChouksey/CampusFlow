"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Users,
  UserCheck,
  UserPlus,
  CreditCard,
  BookOpen,
  FileSpreadsheet,
  Bell,
  ArrowUpRight,
  Loader2,
} from "lucide-react";
import {
  AttendanceTrendCard,
  BarChartCard,
  FeeDonutCard,
} from "@/components/ui/Charts";
import { NavTab } from "@/components/dashboard/Sidebar";

export function OverviewView({
  role,
  onNavigate,
}: {
  role: string;
  onNavigate: (tab: NavTab) => void;
}) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then((d) => setData(d))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-zinc-500">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-lime-600" />
        Loading dashboard analytics...
      </div>
    );
  }

  if (!data) return null;

  // Student Overview
  if (role === "STUDENT") {
    const kpis = data.kpis || {};
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Attendance Rate", value: `${kpis.attendanceRate ?? 0}%`, icon: Users, tab: "timetable" as NavTab },
            { label: "Active Homework", value: kpis.activeHomeworks ?? 0, icon: BookOpen, tab: "homework" as NavTab },
            { label: "Upcoming Exams", value: kpis.upcomingExams ?? 0, icon: FileSpreadsheet, tab: "examinations" as NavTab },
            { label: "Published Results", value: kpis.publishedResults ?? 0, icon: Bell, tab: "marksheets" as NavTab },
          ].map((c, idx) => (
            <motion.button
              key={c.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              onClick={() => onNavigate(c.tab)}
              className="flex items-center justify-between rounded-2xl border border-zinc-200/80 bg-white p-5 text-left shadow-sm hover:border-lime-400 transition"
            >
              <div>
                <p className="text-xs font-medium text-zinc-500">{c.label}</p>
                <p className="mt-1 text-2xl font-bold text-zinc-900">{c.value}</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime-100 text-lime-800">
                <c.icon className="h-5 w-5" />
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    );
  }

  // Parent Overview
  if (role === "PARENT") {
    const kpis = data.kpis || {};
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "My Children", value: kpis.childrenCount ?? 0, icon: Users, tab: "students" as NavTab },
            { label: "Active Homework", value: kpis.activeHomeworks ?? 0, icon: BookOpen, tab: "homework" as NavTab },
            { label: "Upcoming Exams", value: kpis.upcomingExams ?? 0, icon: FileSpreadsheet, tab: "examinations" as NavTab },
            { label: "Pending Fees", value: `₹${(kpis.pendingFeeAmount ?? 0).toLocaleString()}`, icon: CreditCard, tab: "fees" as NavTab },
          ].map((c, idx) => (
            <motion.button
              key={c.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              onClick={() => onNavigate(c.tab)}
              className="flex items-center justify-between rounded-2xl border border-zinc-200/80 bg-white p-5 text-left shadow-sm hover:border-lime-400 transition"
            >
              <div>
                <p className="text-xs font-medium text-zinc-500">{c.label}</p>
                <p className="mt-1 text-2xl font-bold text-zinc-900">{c.value}</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime-100 text-lime-800">
                <c.icon className="h-5 w-5" />
              </div>
            </motion.button>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-zinc-900">Children Overview</h3>
              <button onClick={() => onNavigate("marksheets")} className="text-xs font-semibold text-lime-700 hover:underline">
                View Report Cards
              </button>
            </div>
            <div className="space-y-3">
              {(data.children || []).map((child: any) => (
                <div key={child.id} className="flex items-center justify-between rounded-xl border border-zinc-100 bg-zinc-50/70 p-3.5">
                  <div>
                    <div className="text-sm font-semibold text-zinc-900">{child.name}</div>
                    <div className="text-xs text-zinc-500">
                      {child.class?.name}-{child.class?.section} • Roll {child.rollNumber}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-semibold text-lime-700">{child.attendanceRate}% Attendance</div>
                    <div className="text-[11px] text-zinc-500">{child.marks?.length || 0} Published Results</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-zinc-900">Latest School Notices</h3>
              <button onClick={() => onNavigate("notices")} className="text-xs font-semibold text-lime-700 hover:underline">
                All Notices
              </button>
            </div>
            <div className="space-y-3">
              {(data.notices || []).map((n: any) => (
                <div key={n.id} className="rounded-xl border border-zinc-100 bg-zinc-50/70 p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-zinc-900">{n.title}</span>
                    <span className="rounded-md bg-lime-100 px-2 py-0.5 text-[10px] font-bold text-lime-800">
                      {n.category}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-zinc-600 line-clamp-2">{n.content}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Admin / Super Admin / Teacher Overview
  const kpis = data.kpis || {};
  const charts = data.charts || {};

  const kpiCards = [
    { label: "Total Students", value: kpis.totalStudents ?? 0, icon: Users, tab: "students" as NavTab },
    { label: "Total Teachers", value: kpis.totalTeachers ?? 0, icon: UserCheck, tab: "teachers" as NavTab },
    { label: "Total Admissions", value: kpis.totalAdmissions ?? 0, icon: UserPlus, tab: "admissions" as NavTab },
    { label: "Pending Fees", value: `₹${(kpis.pendingFeesAmount ?? 0).toLocaleString()}`, icon: CreditCard, tab: "fees" as NavTab },
    { label: "Today's Homework", value: kpis.todaysHomeworkCount ?? 0, icon: BookOpen, tab: "homework" as NavTab },
    { label: "Upcoming Exams", value: kpis.upcomingExamsCount ?? 0, icon: FileSpreadsheet, tab: "examinations" as NavTab },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {kpiCards.map((c, idx) => (
          <motion.button
            key={c.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.04 }}
            onClick={() => onNavigate(c.tab)}
            className="flex flex-col justify-between rounded-2xl border border-zinc-200/80 bg-white p-4 text-left shadow-sm hover:border-lime-400 transition"
          >
            <div className="flex items-center justify-between">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-lime-100 text-lime-800">
                <c.icon className="h-4 w-4" />
              </div>
              <ArrowUpRight className="h-4 w-4 text-zinc-300" />
            </div>
            <div className="mt-3">
              <div className="text-xl font-bold text-zinc-900">{c.value}</div>
              <div className="text-xs font-medium text-zinc-500">{c.label}</div>
            </div>
          </motion.button>
        ))}
      </div>

      {/* Interactive Charts Row 1 */}
      <div className="grid gap-6 lg:grid-cols-3">
        <BarChartCard
          title="Student Enrollment"
          subtitle="Students per class section"
          data={(charts.enrollmentChart || []).map((e: any) => ({
            label: e.label,
            value: e.students,
          }))}
        />
        <FeeDonutCard
          collected={charts.feeBreakdown?.collected ?? 0}
          pending={charts.feeBreakdown?.pending ?? 0}
          overdue={charts.feeBreakdown?.overdue ?? 0}
        />
        <AttendanceTrendCard data={charts.attendanceChart || []} />
      </div>

      {/* Interactive Charts Row 2 */}
      <div className="grid gap-6 lg:grid-cols-2">
        <BarChartCard
          title="Admission Lead Pipeline"
          subtitle="Enquiries by current status"
          data={(charts.admissionFunnel || []).map((a: any) => ({
            label: a.status.replace("_", " "),
            value: a.count,
          }))}
        />
        <BarChartCard
          title="WhatsApp Communication Activity"
          subtitle="Automated notifications by category"
          data={(charts.communicationChart || []).map((c: any) => ({
            label: c.category,
            value: c.count,
          }))}
        />
      </div>

      {/* Recent Notifications & Recent Admission Enquiries */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-zinc-900">
              <Bell className="h-4 w-4 text-lime-600" /> Recent Notifications
            </h3>
            <button onClick={() => onNavigate("whatsapp")} className="text-xs font-semibold text-lime-700 hover:underline">
              WhatsApp Logs
            </button>
          </div>
          <div className="space-y-2.5">
            {(data.recentNotifications || []).map((n: any) => (
              <div key={n.id} className="rounded-xl border border-zinc-100 bg-zinc-50/70 p-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-zinc-900">{n.title}</span>
                  <span className="rounded-md bg-white px-2 py-0.5 text-[10px] font-medium text-zinc-500 border border-zinc-200">
                    {n.channel} • {n.status}
                  </span>
                </div>
                <p className="mt-1 text-xs text-zinc-600 line-clamp-2">{n.message}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-zinc-900">
              <UserPlus className="h-4 w-4 text-lime-600" /> Recent Admission Enquiries
            </h3>
            <button onClick={() => onNavigate("admissions")} className="text-xs font-semibold text-lime-700 hover:underline">
              Manage Pipeline
            </button>
          </div>
          <div className="space-y-2.5">
            {(data.recentAdmissions || []).map((a: any) => (
              <div key={a.id} className="flex items-center justify-between rounded-xl border border-zinc-100 bg-zinc-50/70 p-3">
                <div>
                  <div className="text-xs font-semibold text-zinc-900">
                    {a.studentName}{" "}
                    <span className="font-mono text-[10px] text-zinc-500">({a.enquiryCode})</span>
                  </div>
                  <div className="text-[11px] text-zinc-500">
                    Parent: {a.parentName} • {a.parentPhone}
                  </div>
                </div>
                <span className="rounded-full bg-lime-100 px-2.5 py-0.5 text-[10px] font-bold text-lime-800">
                  {a.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
