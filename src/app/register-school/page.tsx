"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { MarketingNav } from "@/components/marketing/MarketingChrome";
import { ArrowRight, Building2, ShieldCheck } from "lucide-react";

export default function RegisterSchoolPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    schoolName: "",
    logoUrl: "",
    schoolEmail: "",
    phone: "",
    address: "",
    country: "India",
    state: "",
    city: "",
    board: "CBSE",
    schoolType: "K-12",
    adminName: "",
    adminEmail: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/schools/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to register school");
        setLoading(false);
        return;
      }
      router.push("/onboarding");
      router.refresh();
    } catch {
      setError("Network error during school registration.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-zinc-900">
      <MarketingNav />
      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm sm:p-10">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-lime-700">
            <Building2 className="h-4 w-4" /> Multi-Tenant School Onboarding
          </div>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">Register Your School</h1>
          <p className="mt-1 text-sm text-zinc-500">
            Create an isolated school tenant with a unique school ID, custom portal URL, and administrator workspace.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-6">
            {error && (
              <div className="rounded-xl bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
                {error}
              </div>
            )}

            <div className="space-y-4">
              <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-400">School Details</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <input required placeholder="School Name *" value={form.schoolName} onChange={(e) => setForm({ ...form, schoolName: e.target.value })} className="rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm" />
                <input placeholder="School Logo URL (optional)" value={form.logoUrl} onChange={(e) => setForm({ ...form, logoUrl: e.target.value })} className="rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm" />
                <input required type="email" placeholder="Official School Email *" value={form.schoolEmail} onChange={(e) => setForm({ ...form, schoolEmail: e.target.value })} className="rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm" />
                <input required placeholder="Contact Number *" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm" />
                <input required placeholder="Street Address *" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="sm:col-span-2 rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm" />
                <input required placeholder="City *" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm" />
                <input required placeholder="State *" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className="rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm" />
                <input required placeholder="Country *" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} className="rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm" />
                <div className="grid grid-cols-2 gap-3">
                  <select value={form.board} onChange={(e) => setForm({ ...form, board: e.target.value })} className="rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-sm">
                    <option value="CBSE">CBSE</option>
                    <option value="ICSE">ICSE</option>
                    <option value="IB">IB</option>
                    <option value="IGCSE">IGCSE</option>
                    <option value="State Board">State Board</option>
                  </select>
                  <select value={form.schoolType} onChange={(e) => setForm({ ...form, schoolType: e.target.value })} className="rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-sm">
                    <option value="K-12">K-12</option>
                    <option value="Primary">Primary</option>
                    <option value="High School">High School</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="space-y-4 border-t border-zinc-100 pt-6">
              <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Primary School Administrator</h2>
              <div className="grid gap-4 sm:grid-cols-3">
                <input required placeholder="Administrator Name *" value={form.adminName} onChange={(e) => setForm({ ...form, adminName: e.target.value })} className="rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm" />
                <input required type="email" placeholder="Admin Email *" value={form.adminEmail} onChange={(e) => setForm({ ...form, adminEmail: e.target.value })} className="rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm" />
                <input required type="password" minLength={6} placeholder="Password (min 6) *" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm" />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <span className="inline-flex items-center gap-1.5 text-xs text-zinc-500">
                <ShieldCheck className="h-4 w-4 text-lime-600" />
                Isolated PostgreSQL tenant provisioned instantly
              </span>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-xl bg-lime-400 px-6 py-3 text-sm font-bold text-zinc-900 hover:bg-lime-500 disabled:opacity-60 transition"
              >
                {loading ? "Creating School Tenant..." : "Create School & Start Onboarding"}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </form>

          <p className="mt-6 text-center text-xs text-zinc-500">
            Already registered?{" "}
            <Link href="/login" className="font-semibold text-zinc-900 hover:underline">
              Existing School Login
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
