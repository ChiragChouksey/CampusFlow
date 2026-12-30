import Link from "next/link";
import { MarketingFooter, MarketingNav } from "@/components/marketing/MarketingChrome";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-zinc-900">
      <MarketingNav />
      <main className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8 space-y-8">
        <div>
          <span className="rounded-full bg-lime-100 px-3 py-1 text-xs font-bold text-lime-900">Our Mission</span>
          <h1 className="mt-3 text-4xl font-bold tracking-tight">Eliminating manual school chaos with intelligent automation.</h1>
          <p className="mt-4 text-base leading-relaxed text-zinc-600">
            EduPulse 3D ERP was architected to bridge the gap between school administration, teachers, parents, and students. By combining a multi-tenant PostgreSQL ERP core with WhatsApp Business Cloud automation and a database-grounded AI Assistant, schools save hundreds of administrative hours every month.
          </p>
        </div>
        <div className="grid gap-6 sm:grid-cols-3 rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
          <div>
            <div className="text-3xl font-bold text-zinc-900">100%</div>
            <div className="mt-1 text-xs text-zinc-500">Tenant-Isolated Architecture</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-lime-600">5 Roles</div>
            <div className="mt-1 text-xs text-zinc-500">Super Admin, Admin, Teacher, Parent, Student</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-zinc-900">24/7</div>
            <div className="mt-1 text-xs text-zinc-500">Grounded AI Parent Support</div>
          </div>
        </div>
        <Link href="/register-school" className="inline-flex rounded-xl bg-lime-400 px-5 py-3 text-sm font-bold text-zinc-900 hover:bg-lime-500">
          Register Your School
        </Link>
      </main>
      <MarketingFooter />
    </div>
  );
}
