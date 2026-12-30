import Link from "next/link";
import { MarketingFooter, MarketingNav } from "@/components/marketing/MarketingChrome";
import { Check } from "lucide-react";

const PLANS = [
  {
    name: "Starter Campus",
    price: "₹4,999",
    period: "/month",
    desc: "Ideal for growing schools up to 500 students.",
    features: ["Multi-tenant School Portal", "Admissions, Homework & Exams", "Fee Management & Receipts", "WhatsApp Demo / Cloud Integration"],
    cta: "Register Your School",
    href: "/register-school",
    highlighted: false,
  },
  {
    name: "Growth AI ERP",
    price: "₹9,999",
    period: "/month",
    desc: "Full ERP + AI Assistant + WhatsApp automation up to 2,000 students.",
    features: ["Everything in Starter", "DB-Grounded AI School Assistant", "HR, Payroll, Transport & Security", "Library & Inventory Management", "Custom School Branding & URL"],
    cta: "Start Free Onboarding",
    href: "/register-school",
    highlighted: true,
  },
  {
    name: "Enterprise Group",
    price: "Custom",
    period: "",
    desc: "For multi-branch school networks with Super Admin governance.",
    features: ["Unlimited Campuses", "Dedicated PostgreSQL & SLA", "Custom ERP Integrations", "Priority Onboarding Engineer"],
    cta: "Book a Demo",
    href: "/book-demo",
    highlighted: false,
  },
];

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-zinc-900">
      <MarketingNav />
      <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <h1 className="text-4xl font-bold tracking-tight">Transparent SaaS Pricing</h1>
          <p className="mt-3 text-base text-zinc-600">Scale from a single academy to a nationwide school network.</p>
        </div>
        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {PLANS.map((p) => (
            <div
              key={p.name}
              className={`flex flex-col justify-between rounded-3xl p-8 shadow-sm ${
                p.highlighted ? "border-2 border-lime-400 bg-zinc-900 text-white" : "border border-zinc-200 bg-white"
              }`}
            >
              <div>
                <h2 className="text-lg font-bold">{p.name}</h2>
                <div className="mt-3 flex items-baseline gap-1">
                  <span className="text-3xl font-bold">{p.price}</span>
                  <span className={`text-xs ${p.highlighted ? "text-zinc-400" : "text-zinc-500"}`}>{p.period}</span>
                </div>
                <p className={`mt-2 text-xs ${p.highlighted ? "text-zinc-300" : "text-zinc-600"}`}>{p.desc}</p>
                <ul className="mt-6 space-y-2.5 text-sm">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-lime-500 shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                href={p.href}
                className={`mt-8 block rounded-xl py-3 text-center text-sm font-bold transition ${
                  p.highlighted ? "bg-lime-400 text-zinc-900 hover:bg-lime-500" : "bg-zinc-900 text-white hover:bg-zinc-800"
                }`}
              >
                {p.cta}
              </Link>
            </div>
          ))}
        </div>
      </main>
      <MarketingFooter />
    </div>
  );
}
