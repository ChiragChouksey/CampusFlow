"use client";

import { useState } from "react";
import { MarketingFooter, MarketingNav } from "@/components/marketing/MarketingChrome";
import { CheckCircle2 } from "lucide-react";

export default function ContactPage() {
  const [form, setForm] = useState({ fullName: "", schoolName: "", email: "", phone: "", message: "" });
  const [sent, setSent] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/demo-booking", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, type: "CONTACT" }),
    });
    if (res.ok) setSent(true);
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-zinc-900">
      <MarketingNav />
      <main className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold tracking-tight">Contact Our Team</h1>
        <p className="mt-2 text-sm text-zinc-600">Have questions about multi-tenant deployment, WhatsApp Cloud API setup, or pricing? Reach out below.</p>
        <div className="mt-8 rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
          {sent ? (
            <div className="text-center space-y-2 py-6">
              <CheckCircle2 className="mx-auto h-10 w-10 text-lime-600" />
              <h2 className="text-lg font-bold">Message Received!</h2>
              <p className="text-xs text-zinc-500">Our team will respond to your email shortly.</p>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <input required placeholder="Your Name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm" />
              <input required placeholder="School / Organization Name" value={form.schoolName} onChange={(e) => setForm({ ...form, schoolName: e.target.value })} className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm" />
              <div className="grid gap-4 sm:grid-cols-2">
                <input required type="email" placeholder="Work Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm" />
                <input required placeholder="Phone Number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm" />
              </div>
              <textarea required rows={4} placeholder="How can we help?" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm" />
              <button type="submit" className="w-full rounded-xl bg-zinc-900 py-3 text-sm font-semibold text-white hover:bg-zinc-800">
                Send Message
              </button>
            </form>
          )}
        </div>
      </main>
      <MarketingFooter />
    </div>
  );
}
