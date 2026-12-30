"use client";

import { useEffect, useState, Suspense } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Building2, CheckCircle2, Clock, GraduationCap, MapPin, Phone, Bus } from "lucide-react";
import { ChatbotWidget } from "@/components/ui/ChatbotWidget";

function SchoolPortalContent() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug;
  const [school, setSchool] = useState<any>(null);
  const [notFound, setNotFound] = useState(false);
  const [form, setForm] = useState({ studentName: "", parentName: "", parentPhone: "", parentEmail: "", applyingClassId: "" });
  const [submittedCode, setSubmittedCode] = useState("");

  useEffect(() => {
    fetch(`/api/schools/${slug}`)
      .then((r) => {
        if (!r.ok) throw new Error("Not found");
        return r.json();
      })
      .then((d) => setSchool(d.school))
      .catch(() => setNotFound(true));
  }, [slug]);

  async function submitEnquiry(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, schoolId: school.id }),
    });
    const d = await res.json();
    if (res.ok) setSubmittedCode(d.admission?.enquiryCode);
  }

  if (notFound) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] p-6 text-center">
        <h1 className="text-2xl font-bold text-zinc-900">School Portal Not Found</h1>
        <p className="mt-2 text-sm text-zinc-500">No active school tenant matches &ldquo;{slug}&rdquo;.</p>
        <Link href="/" className="mt-4 rounded-xl bg-lime-400 px-5 py-2.5 text-sm font-bold text-zinc-900">
          Back to EduPulse
        </Link>
      </div>
    );
  }

  if (!school) {
    return <div className="flex min-h-screen items-center justify-center text-sm text-zinc-500">Loading school portal...</div>;
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-zinc-900">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-xl text-zinc-900 shadow-sm"
              style={{ backgroundColor: school.primaryColor || "#84CC16" }}
            >
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold">{school.name}</h1>
              <p className="text-xs text-zinc-500">{school.board} • {school.city}, {school.state}</p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <Link href="/login" className="rounded-xl bg-zinc-900 px-4 py-2 text-xs font-semibold text-white">
              Member Login
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-10 px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="space-y-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-lime-100 px-3 py-1 text-xs font-bold text-lime-900">
              <Building2 className="h-3.5 w-3.5" /> Official School Portal • {school.code}
            </span>
            <h2 className="text-3xl font-bold tracking-tight">{school.tagline || school.name}</h2>
            <div className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-6 text-sm text-zinc-600 shadow-sm">
              <div className="flex items-start gap-2.5"><MapPin className="h-4 w-4 text-lime-600 mt-0.5" /> {school.address}, {school.city}, {school.state}</div>
              <div className="flex items-start gap-2.5"><Clock className="h-4 w-4 text-lime-600 mt-0.5" /> {school.timings}</div>
              <div className="flex items-start gap-2.5"><Bus className="h-4 w-4 text-lime-600 mt-0.5" /> {school.transportInfo}</div>
              <div className="flex items-start gap-2.5"><Phone className="h-4 w-4 text-lime-600 mt-0.5" /> {school.phone} • {school.email}</div>
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
              <h3 className="text-base font-bold text-zinc-900">Submit Admission Enquiry</h3>
              {submittedCode ? (
                <div className="mt-4 flex items-center gap-2 rounded-xl bg-lime-50 p-4 text-xs font-semibold text-lime-900">
                  <CheckCircle2 className="h-5 w-5 text-lime-600" />
                  Enquiry submitted! Reference: {submittedCode}
                </div>
              ) : (
                <form onSubmit={submitEnquiry} className="mt-4 grid gap-3 sm:grid-cols-2">
                  <input required placeholder="Student Name" value={form.studentName} onChange={(e) => setForm({ ...form, studentName: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
                  <select value={form.applyingClassId} onChange={(e) => setForm({ ...form, applyingClassId: e.target.value })} className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs">
                    <option value="">Select Class</option>
                    {(school.classes || []).map((c: any) => <option key={c.id} value={c.id}>{c.name}-{c.section}</option>)}
                  </select>
                  <input required placeholder="Parent Name" value={form.parentName} onChange={(e) => setForm({ ...form, parentName: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
                  <input required placeholder="WhatsApp Number" value={form.parentPhone} onChange={(e) => setForm({ ...form, parentPhone: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
                  <button type="submit" className="sm:col-span-2 rounded-xl bg-lime-400 py-2.5 text-xs font-bold text-zinc-900 hover:bg-lime-500">
                    Submit Enquiry to {school.name}
                  </button>
                </form>
              )}
            </div>
          </div>

          <ChatbotWidget schoolId={school.id} />
        </div>
      </main>
    </div>
  );
}

export default function SchoolPortalPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center text-sm text-zinc-500">Loading school portal...</div>}>
      <SchoolPortalContent />
    </Suspense>
  );
}
