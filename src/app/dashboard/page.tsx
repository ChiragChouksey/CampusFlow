"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Role } from "@prisma/client";
import { Loader2, Menu, Sparkles } from "lucide-react";
import { NavTab, Sidebar } from "@/components/dashboard/Sidebar";
import { OverviewView } from "@/components/dashboard/views/OverviewView";
import { StudentsView, TeachersView } from "@/components/dashboard/views/StudentsTeachersView";
import { AdmissionsView } from "@/components/dashboard/views/AdmissionsView";
import { ClassesView, HomeworkView } from "@/components/dashboard/views/AcademicsView";
import { ExaminationsView, MarksheetsView } from "@/components/dashboard/views/ExamsMarksView";
import { FeesView } from "@/components/dashboard/views/FeesView";
import {
  EventsView,
  NoticesView,
  PTMView,
  WhatsAppAutomationView,
} from "@/components/dashboard/views/CommunicationView";
import {
  ReportsView,
  SchoolsView,
  SettingsView,
} from "@/components/dashboard/views/ReportsSettingsView";
import {
  HrPayrollView,
  LibraryInventoryView,
  SecurityView,
  TimetableLessonView,
  TransportView,
} from "@/components/dashboard/views/ExpandedErpViews";
import { ChatbotWidget } from "@/components/ui/ChatbotWidget";

interface UserSession {
  id: string;
  name: string;
  email: string;
  role: Role;
  schoolId: string | null;
  school?: { id: string; name: string; academicYear: string } | null;
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<NavTab>("dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => {
        if (!r.ok) throw new Error("Unauthenticated");
        return r.json();
      })
      .then((d) => {
        if (!d?.user) throw new Error("No user");
        setUser(d.user);
      })
      .catch(() => {
        router.replace("/login");
      })
      .finally(() => setLoading(false));
  }, [router]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] text-sm text-zinc-500">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-lime-600" />
        Loading your workspace...
      </div>
    );
  }

  const schoolName = user.school?.name || "EduPulse Platform";

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      <Sidebar
        role={user.role}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        userName={user.name}
        schoolName={schoolName}
        onLogout={handleLogout}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex flex-1 flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-zinc-200/80 bg-white/85 px-4 py-3.5 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-xl border border-zinc-200 p-2 text-zinc-700 hover:bg-zinc-50 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div>
              <h1 className="text-base font-bold capitalize text-zinc-900">
                {activeTab === "whatsapp"
                  ? "WhatsApp Automation"
                  : activeTab === "ptm"
                  ? "PTM Schedules"
                  : activeTab === "assistant"
                  ? "AI School Assistant"
                  : activeTab}
              </h1>
              <p className="text-[11px] text-zinc-500">
                {schoolName} • Academic Year {user.school?.academicYear || "2026-2027"}
              </p>
            </div>
          </div>

          <button
            onClick={() => setActiveTab("assistant")}
            className="inline-flex items-center gap-1.5 rounded-xl bg-lime-100 px-3 py-1.5 text-xs font-semibold text-lime-900 hover:bg-lime-200 transition"
          >
            <Sparkles className="h-3.5 w-3.5 text-lime-700" /> Ask AI Assistant
          </button>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {activeTab === "dashboard" && <OverviewView role={user.role} onNavigate={setActiveTab} />}
          {activeTab === "schools" && <SchoolsView />}
          {activeTab === "students" && <StudentsView role={user.role} />}
          {activeTab === "teachers" && <TeachersView role={user.role} />}
          {activeTab === "admissions" && <AdmissionsView />}
          {activeTab === "classes" && <ClassesView role={user.role} />}
          {activeTab === "timetable" && <TimetableLessonView role={user.role} />}
          {activeTab === "homework" && <HomeworkView role={user.role} />}
          {activeTab === "notices" && <NoticesView role={user.role} />}
          {activeTab === "examinations" && <ExaminationsView role={user.role} />}
          {activeTab === "marksheets" && <MarksheetsView role={user.role} />}
          {activeTab === "fees" && <FeesView role={user.role} />}
          {activeTab === "events" && <EventsView role={user.role} />}
          {activeTab === "ptm" && <PTMView role={user.role} />}
          {activeTab === "hr" && <HrPayrollView role={user.role} />}
          {activeTab === "transport" && <TransportView role={user.role} />}
          {activeTab === "security" && <SecurityView />}
          {activeTab === "library" && <LibraryInventoryView />}
          {activeTab === "whatsapp" && <WhatsAppAutomationView />}
          {activeTab === "assistant" && (
            <div className="mx-auto max-w-3xl">
              <ChatbotWidget schoolId={user.schoolId || undefined} />
            </div>
          )}
          {activeTab === "reports" && <ReportsView />}
          {activeTab === "settings" && <SettingsView role={user.role} />}
        </main>
      </div>
    </div>
  );
}
