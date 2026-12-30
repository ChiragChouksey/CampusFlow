"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, GraduationCap, Loader2, Save } from "lucide-react";

const STEPS = [
  "School Profile",
  "Academic Configuration",
  "Classes & Sections",
  "Subjects & Departments",
  "Fee Configuration",
  "Staff & Teacher Setup",
  "Branding & Customization",
  "Communication Integration",
];

export default function OnboardingPage() {
  const router = useRouter();
  const [school, setSchool] = useState<any>(null);
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [tagline, setTagline] = useState("");
  const [academicYear, setAcademicYear] = useState("2026-2027");
  const [timings, setTimings] = useState("Mon-Fri: 8:00 AM - 2:30 PM");
  const [classesInput, setClassesInput] = useState("Grade 1-A, Grade 5-A, Grade 8-A");
  const [subjectsInput, setSubjectsInput] = useState("Mathematics:MATH, Science:SCI, English:ENG");
  const [monthlyFee, setMonthlyFee] = useState(5000);
  const [teacherName, setTeacherName] = useState("");
  const [teacherEmail, setTeacherEmail] = useState("");
  const [primaryColor, setPrimaryColor] = useState("#84CC16");
  const [whatsappMode, setWhatsappMode] = useState("DEMO");

  useEffect(() => {
    fetch("/api/onboarding")
      .then((r) => {
        if (!r.ok) throw new Error("Auth required");
        return r.json();
      })
      .then((d) => {
        if (d.school) {
          setSchool(d.school);
          setStep(d.school.onboardingStep || 1);
          setTagline(d.school.tagline || "");
          setAcademicYear(d.school.academicYear || "2026-2027");
          setTimings(d.school.timings || "Mon-Fri: 8:00 AM - 2:30 PM");
          setPrimaryColor(d.school.primaryColor || "#84CC16");
        }
      })
      .catch(() => router.replace("/login"))
      .finally(() => setLoading(false));
  }, [router]);

  async function saveStep(nextStep: number, complete = false) {
    setSaving(true);
    const classesToCreate =
      step === 3 || step === 5 || complete
        ? classesInput
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
            .map((entry) => {
              const [name, section] = entry.split("-");
              return { name: name?.trim() || entry, section: section?.trim() || "A", monthlyFee, annualFee: monthlyFee * 3 };
            })
        : undefined;

    const subjectsToCreate =
      step === 4 || complete
        ? subjectsInput
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
            .map((entry) => {
              const [name, code] = entry.split(":");
              return { name: name?.trim() || entry, code: code?.trim() || entry.slice(0, 4) };
            })
        : undefined;

    const teachersToCreate =
      (step === 6 || complete) && teacherName && teacherEmail
        ? [{ name: teacherName, email: teacherEmail }]
        : undefined;

    await fetch("/api/onboarding", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        step: nextStep,
        completed: complete,
        profile: { tagline, academicYear, timings },
        branding: { primaryColor },
        onboardingData: { whatsappMode, lastSavedAt: new Date().toISOString() },
        classesToCreate,
        subjectsToCreate,
        teachersToCreate,
      }),
    });

    setSaving(false);
    if (complete) {
      router.push("/dashboard");
      router.refresh();
    } else {
      setStep(nextStep);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] text-sm text-zinc-500">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-lime-600" /> Loading onboarding wizard...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] px-4 py-10">
      <div className="mx-auto max-w-4xl">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime-400 text-zinc-900">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-zinc-900">{school?.name}</div>
              <div className="text-xs text-zinc-500">
                Portal URL: <code className="text-lime-700">/school/{school?.slug}</code>
              </div>
            </div>
          </div>
          <button
            onClick={() => saveStep(step, false).then(() => router.push("/dashboard"))}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
          >
            <Save className="h-3.5 w-3.5" /> Save & Continue Later
          </button>
        </div>

        {/* Step Progress */}
        <div className="mb-6 grid grid-cols-4 gap-2 sm:grid-cols-8">
          {STEPS.map((label, idx) => {
            const num = idx + 1;
            const active = step === num;
            const done = step > num;
            return (
              <button
                key={label}
                onClick={() => setStep(num)}
                className={`rounded-xl border p-2 text-left transition ${
                  active
                    ? "border-lime-500 bg-lime-50"
                    : done
                    ? "border-lime-200 bg-white"
                    : "border-zinc-200 bg-white/60 opacity-70"
                }`}
              >
                <div className="text-[10px] font-bold text-zinc-400">STEP {num}</div>
                <div className="truncate text-[11px] font-semibold text-zinc-800">{label}</div>
              </button>
            );
          })}
        </div>

        <div className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
          <h1 className="text-xl font-bold text-zinc-900">
            Step {step}: {STEPS[step - 1]}
          </h1>

          <div className="mt-6 space-y-4">
            {step === 1 && (
              <>
                <label className="block text-xs font-medium text-zinc-700">School Tagline</label>
                <input value={tagline} onChange={(e) => setTagline(e.target.value)} placeholder="e.g. Empowering Future Leaders" className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm" />
              </>
            )}
            {step === 2 && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-700">Academic Year</label>
                  <input value={academicYear} onChange={(e) => setAcademicYear(e.target.value)} className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-700">School Timings</label>
                  <input value={timings} onChange={(e) => setTimings(e.target.value)} className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm" />
                </div>
              </div>
            )}
            {step === 3 && (
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700">Classes & Sections (comma-separated)</label>
                <input value={classesInput} onChange={(e) => setClassesInput(e.target.value)} className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm" />
                <p className="mt-1 text-xs text-zinc-500">These classes will be provisioned in your tenant database.</p>
              </div>
            )}
            {step === 4 && (
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700">Subjects (Name:CODE, comma-separated)</label>
                <input value={subjectsInput} onChange={(e) => setSubjectsInput(e.target.value)} className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm" />
              </div>
            )}
            {step === 5 && (
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700">Default Monthly Tuition Fee (₹)</label>
                <input type="number" value={monthlyFee} onChange={(e) => setMonthlyFee(Number(e.target.value))} className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm" />
              </div>
            )}
            {step === 6 && (
              <div className="grid gap-4 sm:grid-cols-2">
                <input placeholder="First Teacher Name (optional)" value={teacherName} onChange={(e) => setTeacherName(e.target.value)} className="rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm" />
                <input type="email" placeholder="Teacher Email (optional)" value={teacherEmail} onChange={(e) => setTeacherEmail(e.target.value)} className="rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm" />
              </div>
            )}
            {step === 7 && (
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700">Brand Accent Color</label>
                <div className="flex items-center gap-3">
                  <input type="color" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className="h-10 w-16 rounded-lg border border-zinc-200" />
                  <span className="font-mono text-xs text-zinc-600">{primaryColor}</span>
                </div>
              </div>
            )}
            {step === 8 && (
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700">WhatsApp & AI Mode</label>
                <select value={whatsappMode} onChange={(e) => setWhatsappMode(e.target.value)} className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm">
                  <option value="DEMO">Demo Mode (Simulated WhatsApp & DB-Grounded AI)</option>
                  <option value="CLOUD_API">WhatsApp Business Cloud API (Env Configured)</option>
                </select>
              </div>
            )}
          </div>

          <div className="mt-8 flex items-center justify-between border-t border-zinc-100 pt-5">
            <button
              type="button"
              disabled={step === 1 || saving}
              onClick={() => setStep(Math.max(1, step - 1))}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 px-4 py-2.5 text-xs font-semibold text-zinc-700 disabled:opacity-40"
            >
              <ArrowLeft className="h-4 w-4" /> Previous
            </button>

            {step < 8 ? (
              <button
                type="button"
                disabled={saving}
                onClick={() => saveStep(step + 1, false)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-zinc-800"
              >
                {saving ? "Saving..." : "Save & Next"} <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={saving}
                onClick={() => saveStep(8, true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-lime-400 px-6 py-2.5 text-xs font-bold text-zinc-900 hover:bg-lime-500"
              >
                <CheckCircle2 className="h-4 w-4" /> Launch Customized ERP
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
