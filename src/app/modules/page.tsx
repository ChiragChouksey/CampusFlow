import Link from "next/link";
import { MarketingFooter, MarketingNav } from "@/components/marketing/MarketingChrome";

const MODULE_GROUPS = [
  { group: "Administration", items: ["Student Management", "Teacher Management", "Admission Lead CRM", "Classes & Sections", "Attendance Tracking", "Timetable", "Student Documents"] },
  { group: "Academics", items: ["Subjects & Curriculum", "Daily Homework & PDFs", "Lesson Planning", "Examinations", "Subject-Wise Marks", "Report Cards", "Academic Calendar"] },
  { group: "Finance", items: ["Class Fee Structures", "Fee Collection", "Payment History", "Pending & Overdue Tracking", "Digital Receipts", "Automated WhatsApp Reminders"] },
  { group: "Communication", items: ["WhatsApp Cloud Automation", "Email Notifications", "School Notices", "PTM Schedules", "Events & Holidays", "DB-Grounded AI Assistant"] },
  { group: "HR & Payroll", items: ["Employee Directory", "Staff Leave Requests", "Leave Approvals", "Monthly Payroll Processing", "Salary Breakdown"] },
  { group: "Transport, Security & Library", items: ["Fleet & Drivers", "Bus Routes & Allocations", "Visitor Logs", "Student Gatepasses", "Library Catalog & Issues", "Inventory & Vendors"] },
];

export default function ModulesPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-zinc-900">
      <MarketingNav />
      <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold tracking-tight">Complete Modular School ERP</h1>
        <p className="mt-3 max-w-2xl text-base text-zinc-600">
          Every module is backed by PostgreSQL, role-based permissions, and multi-tenant isolation.
        </p>
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {MODULE_GROUPS.map((m) => (
            <div key={m.group} className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
              <h2 className="text-base font-bold text-zinc-900">{m.group}</h2>
              <ul className="mt-4 space-y-2 text-sm text-zinc-600">
                {m.items.map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-lime-500" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-10 flex gap-3">
          <Link href="/register-school" className="rounded-xl bg-lime-400 px-5 py-3 text-sm font-bold text-zinc-900 hover:bg-lime-500">
            Start 8-Step Onboarding
          </Link>
          <Link href="/login" className="rounded-xl border border-zinc-200 bg-white px-5 py-3 text-sm font-semibold text-zinc-800">
            Explore Demo ERP
          </Link>
        </div>
      </main>
      <MarketingFooter />
    </div>
  );
}
