"use client";

import { useState } from "react";
import { MarketingFooter, MarketingNav } from "@/components/marketing/MarketingChrome";
import { CheckCircle2, Calendar } from "lucide-react";

export default function BookDemoPage() {
  const [form, setForm] = useState({
    fullName: "",
    schoolName: "",
    email: "",
    phone: "",
    studentBand: "500-1500",
    preferredAt: "",
    message: "",
  });
  const [booked, setBooked] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/demo-booking", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, type: "DEMO" }),
    });
    if (res.ok) setBooked(true);
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-zinc-900">
      <MarketingNav />
      <main className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:px-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-lime-100 px-3 py-1 text-xs font-bold text-lime-900">
          <Calendar className="h-3.5 w-3.5" /> Live Guided Walkthrough
        </span>
        <h1 className="mt-3 text-3xl font-bold tracking-tight">Book a Personalized Demo</h1>
        <p className="mt-2 text-sm text-zinc-600">See how EduPulse 3D ERP automates admissions, fees, homework, and WhatsApp communication for your school.</p>

        <div className="mt-8 rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
          {booked ? (
            <div className="text-center space-y-2 py-6">
              <CheckCircle2 className="mx-auto h-10 w-10 text-lime-600" />
              <h2 className="text-lg font-bold">Demo Request Confirmed!</h2>
              <p className="text-xs text-zinc-500">We have saved your booking in our system and will send a calendar invite shortly.</p>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <input required placeholder="Full Name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm" />
              <input required placeholder="School Name" value={form.schoolName} onChange={(e) => setForm({ ...form, schoolName: e.target.value })} className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm" />
              <div className="grid gap-4 sm:grid-cols-2">
                <input required type="email" placeholder="Work Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm" />
                <input required placeholder="Phone / WhatsApp" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm" />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <select value={form.studentBand} onChange={(e) => setForm({ ...form, studentBand: e.target.value })} className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm">
                  <option value="Under 500">Under 500 Students</option>
                  <option value="500-1500">500 – 1,500 Students</option>
                  <option value="1500+">1,500+ Students</option>
                </select>
                <input type="date" value={form.preferredAt} onChange={(e) => setForm({ ...form, preferredAt: e.target.value })} className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm" />
              </div>
              <textarea rows={3} placeholder="Key priorities (WhatsApp automation, Fees, Admissions, Transport...)" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm" />
              <button type="submit" className="w-full rounded-xl bg-lime-400 py-3 text-sm font-bold text-zinc-900 hover:bg-lime-500">
                Confirm Demo Request
              </button>
            </form>
          )}
        </div>
      </main>
      <MarketingFooter />
    </div>
  );
}
