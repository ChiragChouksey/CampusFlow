import Link from "next/link";
import { MarketingFooter, MarketingNav } from "@/components/marketing/MarketingChrome";
import { Bot, CheckCircle2, CreditCard, FileSpreadsheet, Lock, MessageSquare, ShieldCheck, Users } from "lucide-react";

const FEATURES = [
  { icon: MessageSquare, title: "WhatsApp Cloud Automation", desc: "Automated alerts for homework, fees, exams, PTM, holidays, and admission leads with opt-in consent." },
  { icon: Bot, title: "DB-Grounded AI Assistant", desc: "Answers parent questions 24/7 strictly from verified school database records without hallucination." },
  { icon: Users, title: "Multi-Tenant Isolation", desc: "Each school operates in an isolated tenant with custom slug URLs, branding, and strict backend authorization." },
  { icon: FileSpreadsheet, title: "Academics & Report Cards", desc: "Timetables, lesson plans, homework attachments, exam schedules, and automated grading." },
  { icon: CreditCard, title: "Smart Fee & Finance", desc: "Class-wise fee structures, payment history, receipts, and automated overdue WhatsApp reminders." },
  { icon: Lock, title: "Campus Security & Gatepass", desc: "Digital visitor logs, pickup authorization, and student gatepasses approved by staff." },
];

export default function FeaturesPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-zinc-900">
      <MarketingNav />
      <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-lime-100 px-3 py-1 text-xs font-bold text-lime-900">
            <ShieldCheck className="h-3.5 w-3.5" /> Platform Capabilities
          </span>
          <h1 className="mt-3 text-4xl font-bold tracking-tight">Built for modern multi-tenant schools</h1>
          <p className="mt-3 text-base text-zinc-600">
            Every workflow is engineered for real-time reliability, role-based security, and zero manual follow-up.
          </p>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-lime-100 text-lime-800">
                <f.icon className="h-5 w-5" />
              </div>
              <h2 className="text-base font-bold text-zinc-900">{f.title}</h2>
              <p className="mt-2 text-sm text-zinc-600">{f.desc}</p>
            </div>
          ))}
        </div>
        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-zinc-900 p-8 text-white">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-6 w-6 text-lime-400" />
            <span className="text-sm font-semibold">Ready to launch your school&apos;s digital campus?</span>
          </div>
          <Link href="/register-school" className="rounded-xl bg-lime-400 px-5 py-2.5 text-sm font-bold text-zinc-900 hover:bg-lime-500">
            Register Your School
          </Link>
        </div>
      </main>
      <MarketingFooter />
    </div>
  );
}
