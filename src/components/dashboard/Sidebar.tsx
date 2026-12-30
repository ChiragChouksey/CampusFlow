"use client";

import { Role } from "@prisma/client";
import {
  LayoutDashboard,
  Users,
  UserCheck,
  UserPlus,
  School,
  BookOpen,
  Bell,
  FileSpreadsheet,
  Award,
  CreditCard,
  Calendar,
  Handshake,
  MessageSquare,
  BarChart3,
  Settings,
  Bot,
  GraduationCap,
  LogOut,
  Building2,
  X,
  Clock,
  Briefcase,
  Bus,
  ShieldAlert,
  Library,
} from "lucide-react";

export type NavTab =
  | "dashboard"
  | "schools"
  | "students"
  | "teachers"
  | "admissions"
  | "classes"
  | "timetable"
  | "homework"
  | "notices"
  | "examinations"
  | "marksheets"
  | "fees"
  | "events"
  | "ptm"
  | "hr"
  | "transport"
  | "security"
  | "library"
  | "whatsapp"
  | "assistant"
  | "reports"
  | "settings";

interface NavItem {
  id: NavTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: Role[];
}

const NAV_ITEMS: NavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["SUPER_ADMIN", "SCHOOL_ADMIN", "TEACHER", "PARENT"] },
  { id: "schools", label: "Schools", icon: Building2, roles: ["SUPER_ADMIN"] },
  { id: "students", label: "Students", icon: Users, roles: ["SUPER_ADMIN", "SCHOOL_ADMIN", "TEACHER", "PARENT"] },
  { id: "teachers", label: "Teachers", icon: UserCheck, roles: ["SUPER_ADMIN", "SCHOOL_ADMIN"] },
  { id: "admissions", label: "Admissions", icon: UserPlus, roles: ["SUPER_ADMIN", "SCHOOL_ADMIN"] },
  { id: "classes", label: "Classes", icon: School, roles: ["SUPER_ADMIN", "SCHOOL_ADMIN", "TEACHER"] },
  { id: "timetable", label: "Timetable & Plans", icon: Clock, roles: ["SUPER_ADMIN", "SCHOOL_ADMIN", "TEACHER", "PARENT", "STUDENT"] },
  { id: "homework", label: "Homework", icon: BookOpen, roles: ["SUPER_ADMIN", "SCHOOL_ADMIN", "TEACHER", "PARENT", "STUDENT"] },
  { id: "notices", label: "Notices", icon: Bell, roles: ["SUPER_ADMIN", "SCHOOL_ADMIN", "TEACHER", "PARENT", "STUDENT"] },
  { id: "examinations", label: "Examinations", icon: FileSpreadsheet, roles: ["SUPER_ADMIN", "SCHOOL_ADMIN", "TEACHER", "PARENT", "STUDENT"] },
  { id: "marksheets", label: "Marksheets", icon: Award, roles: ["SUPER_ADMIN", "SCHOOL_ADMIN", "TEACHER", "PARENT", "STUDENT"] },
  { id: "fees", label: "Fees", icon: CreditCard, roles: ["SUPER_ADMIN", "SCHOOL_ADMIN", "PARENT", "STUDENT"] },
  { id: "events", label: "Events", icon: Calendar, roles: ["SUPER_ADMIN", "SCHOOL_ADMIN", "TEACHER", "PARENT", "STUDENT"] },
  { id: "ptm", label: "PTM", icon: Handshake, roles: ["SUPER_ADMIN", "SCHOOL_ADMIN", "TEACHER", "PARENT"] },
  { id: "hr", label: "HR & Payroll", icon: Briefcase, roles: ["SUPER_ADMIN", "SCHOOL_ADMIN", "TEACHER"] },
  { id: "transport", label: "Transport", icon: Bus, roles: ["SUPER_ADMIN", "SCHOOL_ADMIN", "TEACHER", "PARENT", "STUDENT"] },
  { id: "security", label: "Security & Gatepass", icon: ShieldAlert, roles: ["SUPER_ADMIN", "SCHOOL_ADMIN", "TEACHER"] },
  { id: "library", label: "Library & Inventory", icon: Library, roles: ["SUPER_ADMIN", "SCHOOL_ADMIN", "TEACHER", "STUDENT"] },
  { id: "whatsapp", label: "WhatsApp Automation", icon: MessageSquare, roles: ["SUPER_ADMIN", "SCHOOL_ADMIN", "TEACHER"] },
  { id: "assistant", label: "AI Assistant", icon: Bot, roles: ["SUPER_ADMIN", "SCHOOL_ADMIN", "TEACHER", "PARENT", "STUDENT"] },
  { id: "reports", label: "Reports", icon: BarChart3, roles: ["SUPER_ADMIN", "SCHOOL_ADMIN"] },
  { id: "settings", label: "Settings", icon: Settings, roles: ["SUPER_ADMIN", "SCHOOL_ADMIN", "TEACHER", "PARENT", "STUDENT"] },
];

export function Sidebar({
  role,
  activeTab,
  onSelectTab,
  userName,
  schoolName,
  onLogout,
  mobileOpen,
  onCloseMobile,
}: {
  role: Role;
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  userName: string;
  schoolName: string;
  onLogout: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}) {
  const visibleItems = NAV_ITEMS.filter((item) => item.roles.includes(role));

  const content = (
    <div className="flex h-full flex-col border-r border-zinc-200/80 bg-white">
      <div className="flex items-center justify-between border-b border-zinc-100 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime-400 text-zinc-900 shadow-sm">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-bold text-zinc-900">EduPulse AI</div>
            <div className="max-w-[140px] truncate text-[11px] text-zinc-500">
              {schoolName}
            </div>
          </div>
        </div>
        <button
          onClick={onCloseMobile}
          className="rounded-lg p-1 text-zinc-500 hover:bg-zinc-100 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {visibleItems.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                onSelectTab(item.id);
                onCloseMobile();
              }}
              className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                active
                  ? "bg-lime-400/90 text-zinc-900 shadow-xs font-semibold"
                  : "text-zinc-600 hover:bg-zinc-100/80 hover:text-zinc-900"
              }`}
            >
              <item.icon className={`h-4 w-4 shrink-0 ${active ? "text-zinc-900" : "text-zinc-400"}`} />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="border-t border-zinc-100 p-4">
        <div className="mb-3 rounded-xl bg-zinc-50 p-3">
          <div className="text-xs font-semibold text-zinc-900 truncate">{userName}</div>
          <div className="mt-0.5 inline-block rounded-md bg-lime-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-lime-800">
            {role.replace("_", " ")}
          </div>
        </div>
        <button
          onClick={onLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-200 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 transition"
        >
          <LogOut className="h-3.5 w-3.5" /> Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{content}</aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-zinc-900/40 backdrop-blur-xs" onClick={onCloseMobile} />
          <div className="relative z-10 w-64 h-full">{content}</div>
        </div>
      )}
    </>
  );
}
