import Link from "next/link";
import { MarketingFooter, MarketingNav } from "@/components/marketing/MarketingChrome";
import { Building2, GraduationCap, Shield, Users } from "lucide-react";

const SOLUTIONS = [
  { icon: Building2, title: "K-12 & International Schools", desc: "Unify admissions, CBSE/IB/ICSE academics, transport, security, and parent communication across all grades." },
  { icon: Users, title: "Multi-Campus School Groups", desc: "Super Admin oversight across multiple schools with isolated tenant databases, branding, and custom URLs." },
  { icon: GraduationCap, title: "Teachers & Academic Heads", desc: "Streamlined homework publishing, lesson planning, timetable management, and marks entry." },
  { icon: Shield, title: "Parents & Students", desc: "Dedicated portals plus instant WhatsApp updates and 24/7 AI Assistant grounded in live school records." },
];

export default function SolutionsPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-zinc-900">
      <MarketingNav />
      <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold tracking-tight">Solutions for every educational institution</h1>
        <p className="mt-3 max-w-2xl text-base text-zinc-600">
          Tailored workflows for single-campus academies, multi-branch groups, faculty, and families.
        </p>
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {SOLUTIONS.map((s) => (
            <div key={s.title} className="rounded-2xl border border-zinc-200 bg-white p-7 shadow-sm">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-lime-100 text-lime-800">
                <s.icon className="h-5 w-5" />
              </div>
              <h2 className="text-lg font-bold">{s.title}</h2>
              <p className="mt-2 text-sm text-zinc-600">{s.desc}</p>
            </div>
          ))}
        </div>
        <div className="mt-10">
          <Link href="/book-demo" className="inline-flex rounded-xl bg-zinc-900 px-5 py-3 text-sm font-semibold text-white hover:bg-zinc-800">
            Schedule a Solution Walkthrough
          </Link>
        </div>
      </main>
      <MarketingFooter />
    </div>
  );
}
