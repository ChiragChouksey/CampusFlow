"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Building2,
  CreditCard,
  Eye,
  EyeOff,
  FileSpreadsheet,
  FlaskConical,
  Library,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
} from "lucide-react";
import { MarketingFooter, MarketingNav } from "@/components/marketing/MarketingChrome";

const SchoolUniverseScene = dynamic(
  () =>
    import("@/components/three/SchoolUniverseScene").then(
      (mod) => mod.SchoolUniverseScene
    ),
  { ssr: false }
);

gsap.registerPlugin(ScrollTrigger);

const SCENES = [
  { id: "scene-01", num: "01", title: "The Campus" },
  { id: "scene-02", num: "02", title: "Architecture of Education" },
  { id: "scene-03", num: "03", title: "Intelligent Administration" },
  { id: "scene-04", num: "04", title: "Academic Excellence" },
  { id: "scene-05", num: "05", title: "Connected Communication" },
  { id: "scene-06", num: "06", title: "Financial Intelligence" },
  { id: "scene-07", num: "07", title: "One Connected Ecosystem" },
  { id: "scene-08", num: "08", title: "Final Conversion" },
];

export function HomeStorytelling() {
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef(0);
  const [activeScene, setActiveScene] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  const isDarkScene = activeScene === 4 || activeScene === 5 || activeScene === 6;

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) setReducedMotion(true);

    const lenis = new Lenis({
      duration: 1.25,
      smoothWheel: true,
    });

    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: containerRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: 1.2,
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress;
          const idx = Math.min(
            SCENES.length - 1,
            Math.floor(self.progress * SCENES.length)
          );
          setActiveScene(idx);
        },
      });
    }, containerRef);

    return () => {
      ctx.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  return (
    <div ref={containerRef} className="relative min-h-screen">
      <SchoolUniverseScene
        scrollProgressRef={scrollProgressRef}
        reducedMotion={reducedMotion}
      />

      <MarketingNav transparent />

      {/* Minimal Architectural HUD */}
      <div className="fixed bottom-6 left-6 z-40 hidden items-center gap-3 sm:flex">
        <div
          className={`flex items-center gap-3 rounded-full border px-4 py-2 text-[11px] font-medium tracking-wider backdrop-blur-md transition-colors duration-500 ${
            isDarkScene
              ? "border-white/15 bg-black/40 text-zinc-200"
              : "border-black/10 bg-white/75 text-zinc-700"
          }`}
        >
          <span className="font-mono font-semibold text-emerald-500">
            {SCENES[activeScene].num} / 08
          </span>
          <span className="h-3 w-px bg-current opacity-20" />
          <span className="uppercase">{SCENES[activeScene].title}</span>
        </div>

        <button
          onClick={() => setReducedMotion(!reducedMotion)}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-[11px] font-medium backdrop-blur-md transition ${
            isDarkScene
              ? "border-white/15 bg-black/40 text-zinc-300 hover:bg-black/60"
              : "border-black/10 bg-white/75 text-zinc-600 hover:bg-white"
          }`}
        >
          {reducedMotion ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
          {reducedMotion ? "Motion On" : "Reduced Motion"}
        </button>
      </div>

      {/* Minimal Side Chapter Dots */}
      <nav className="fixed right-6 top-1/2 z-40 hidden -translate-y-1/2 flex-col gap-2.5 lg:flex">
        {SCENES.map((s, idx) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            title={`${s.num} · ${s.title}`}
            className={`group flex items-center justify-end gap-2 transition`}
          >
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-widest opacity-0 transition-opacity group-hover:opacity-100 ${
                isDarkScene ? "bg-black/60 text-white" : "bg-white/85 text-zinc-800"
              }`}
            >
              {s.title}
            </span>
            <span
              className={`block rounded-full transition-all duration-300 ${
                activeScene === idx
                  ? "h-2.5 w-2.5 bg-emerald-500 ring-4 ring-emerald-500/20"
                  : isDarkScene
                  ? "h-1.5 w-1.5 bg-white/40 hover:bg-white"
                  : "h-1.5 w-1.5 bg-black/25 hover:bg-black"
              }`}
            />
          </a>
        ))}
      </nav>

      {/* ============================================================ */}
      {/* SCENE 01: THE CAMPUS (Hero)                                  */}
      {/* ============================================================ */}
      <section
        id="scene-01"
        className="relative mx-auto flex min-h-screen max-w-7xl flex-col justify-center px-5 pt-24 pb-20 sm:px-8"
      >
        <div className="grid w-full items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-7">
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-emerald-700">
              The Next Generation of School Management
            </p>
            <h1 className="font-editorial text-5xl leading-[1.03] tracking-tight text-[#111315] sm:text-6xl lg:text-[4.4rem]">
              Where Education Meets{" "}
              <span className="italic text-emerald-800">Intelligent</span>{" "}
              Technology.
            </h1>
            <p className="max-w-lg text-base leading-relaxed text-zinc-600">
              One intelligent platform connecting school administration, academics,
              finance, teachers and parents.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/register-school"
                className="inline-flex items-center gap-2 rounded-full bg-[#111315] px-6 py-3.5 text-sm font-medium text-white shadow-sm transition hover:bg-emerald-950"
              >
                Register Your School
                <ArrowUpRight className="h-4 w-4 text-[#A3E635]" />
              </Link>
              <a
                href="#scene-02"
                className="inline-flex items-center gap-2 rounded-full border border-black/15 bg-white/75 px-6 py-3.5 text-sm font-medium text-[#111315] backdrop-blur-md transition hover:bg-white"
              >
                Explore the Platform
              </a>
            </div>
            <div className="flex flex-wrap items-center gap-6 pt-2 text-xs">
              <Link
                href="/login"
                className="font-medium text-zinc-700 underline decoration-black/20 underline-offset-4 transition hover:text-[#111315]"
              >
                Existing School Login
              </Link>
              <Link
                href="/school/greenfield-international"
                className="text-zinc-500 transition hover:text-[#111315]"
              >
                View Sample Campus →
              </Link>
            </div>
          </div>

          {/* Integrated Architectural Telemetry Strip (subtle, minimal) */}
          <div className="hidden lg:col-span-6 lg:flex flex-col items-end gap-3">
            {[
              { label: "Student Enrollment", val: "1,420", meta: "Active across 28 sections" },
              { label: "Attendance Rate", val: "96.4%", meta: "Live morning roll call" },
              { label: "Academic Performance", val: "89.2%", meta: "Term average index" },
              { label: "School Communication", val: "Automated", meta: "WhatsApp · Email · AI" },
            ].map((item) => (
              <div
                key={item.label}
                className="w-64 rounded-2xl border border-black/[0.07] bg-white/65 px-4 py-3 backdrop-blur-md"
              >
                <div className="flex items-baseline justify-between">
                  <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-zinc-500">
                    {item.label}
                  </span>
                  <span className="text-sm font-semibold text-[#111315]">{item.val}</span>
                </div>
                <div className="mt-0.5 text-[11px] text-zinc-500">{item.meta}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* SCENE 02: THE ARCHITECTURE OF EDUCATION                      */}
      {/* ============================================================ */}
      <section
        id="scene-02"
        className="mx-auto flex min-h-screen max-w-7xl items-center px-5 py-24 sm:px-8"
      >
        <div className="max-w-2xl space-y-6 rounded-3xl border border-black/[0.06] bg-white/70 p-8 backdrop-blur-xl sm:p-10">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-emerald-700">
            Scene 02 — The Architecture of Education
          </p>
          <h2 className="font-editorial text-4xl leading-tight text-[#111315] sm:text-5xl">
            Every physical space mirrored in digital intelligence.
          </h2>
          <p className="text-sm leading-relaxed text-zinc-600">
            Designed around the real structure of contemporary educational campuses,
            each architectural wing corresponds directly to a unified ERP suite.
          </p>
          <div className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-3">
            {[
              { name: "Administration", sub: "Records & CRM", icon: Building2 },
              { name: "Classrooms", sub: "Timetable & LMS", icon: BookOpen },
              { name: "Library", sub: "Catalog & Issues", icon: Library },
              { name: "Science Labs", sub: "Inventory & Plans", icon: FlaskConical },
              { name: "Auditorium", sub: "Events & PTM", icon: Users },
              { name: "Sports Facilities", sub: "Clubs & Calendar", icon: Trophy },
            ].map((space) => (
              <div
                key={space.name}
                className="rounded-xl border border-black/[0.06] bg-white/80 p-3.5"
              >
                <space.icon className="h-4 w-4 text-emerald-700" />
                <div className="mt-2 text-xs font-semibold text-[#111315]">{space.name}</div>
                <div className="text-[11px] text-zinc-500">{space.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* SCENE 03: INTELLIGENT ADMINISTRATION                         */}
      {/* ============================================================ */}
      <section
        id="scene-03"
        className="mx-auto flex min-h-screen max-w-7xl items-center justify-end px-5 py-24 sm:px-8"
      >
        <div className="max-w-lg space-y-6 rounded-3xl border border-black/[0.06] bg-white/75 p-8 backdrop-blur-xl sm:p-10">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-emerald-700">
            Scene 03 — West Administration Wing
          </p>
          <h2 className="font-editorial text-4xl leading-tight text-[#111315]">
            Calm, precise command over every school operation.
          </h2>
          <p className="text-sm leading-relaxed text-zinc-600">
            From online admission enquiries to daily attendance and faculty oversight,
            administrators gain instant clarity without spreadsheet sprawl.
          </p>
          <div className="divide-y divide-black/[0.06] border-y border-black/[0.06] text-xs">
            {[
              ["Student Management", "Unified profiles, documents & parent links"],
              ["Admissions Pipeline", "Enquiry CRM with instant acknowledgements"],
              ["Teacher Management", "Qualifications, assignments & leave"],
              ["Attendance Analytics", "Class-wise trends & absence alerts"],
            ].map(([title, desc]) => (
              <div key={title} className="flex items-center justify-between py-3">
                <span className="font-semibold text-[#111315]">{title}</span>
                <span className="text-zinc-500">{desc}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* SCENE 04: ACADEMIC EXCELLENCE                                */}
      {/* ============================================================ */}
      <section
        id="scene-04"
        className="mx-auto flex min-h-screen max-w-7xl items-center px-5 py-24 sm:px-8"
      >
        <div className="max-w-lg space-y-6 rounded-3xl border border-black/[0.06] bg-white/75 p-8 backdrop-blur-xl sm:p-10">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-emerald-700">
            Scene 04 — Academic Pavilion
          </p>
          <h2 className="font-editorial text-4xl leading-tight text-[#111315]">
            Built for thoughtful teaching and measurable progress.
          </h2>
          <p className="text-sm leading-relaxed text-zinc-600">
            Connect daily timetables, homework attachments, examinations, and automated
            report cards into one seamless academic rhythm.
          </p>
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between rounded-xl border border-black/[0.06] bg-white/85 px-4 py-3">
              <span className="flex items-center gap-2 font-medium text-[#111315]">
                <FileSpreadsheet className="h-4 w-4 text-emerald-700" />
                Timetable & Lesson Planning
              </span>
              <span className="font-mono text-[10px] text-zinc-500">WEEKLY</span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-black/[0.06] bg-white/85 px-4 py-3">
              <span className="flex items-center gap-2 font-medium text-[#111315]">
                <BookOpen className="h-4 w-4 text-emerald-700" />
                Homework & Worksheets
              </span>
              <span className="font-mono text-[10px] text-zinc-500">PDF · IMG</span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-black/[0.06] bg-white/85 px-4 py-3">
              <span className="flex items-center gap-2 font-medium text-[#111315]">
                <ShieldCheck className="h-4 w-4 text-emerald-700" />
                Examinations & Report Cards
              </span>
              <span className="font-mono text-[10px] text-emerald-700">PUBLISHED</span>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* SCENE 05: CONNECTED COMMUNICATION (Twilight)                 */}
      {/* ============================================================ */}
      <section
        id="scene-05"
        className="mx-auto flex min-h-screen max-w-7xl items-center justify-center px-5 py-24 sm:px-8"
      >
        <div className="max-w-3xl space-y-6 rounded-3xl border border-white/10 bg-[#111315]/78 p-8 text-white backdrop-blur-xl sm:p-12">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-emerald-400">
            Scene 05 — Connected Communication
          </p>
          <h2 className="font-editorial text-4xl leading-tight sm:text-5xl">
            Every notice, update and reminder delivered at the right moment.
          </h2>
          <p className="text-sm leading-relaxed text-zinc-300">
            Automated WhatsApp Business Cloud API notifications, email acknowledgements,
            and a database-grounded AI Assistant keep administrators, teachers, parents,
            and students effortlessly aligned.
          </p>
          <div className="grid gap-3 pt-2 sm:grid-cols-4 text-xs">
            {[
              { label: "Administrators", detail: "Instant oversight" },
              { label: "Teachers", detail: "Class broadcasts" },
              { label: "Parents", detail: "WhatsApp + Portal" },
              { label: "Students", detail: "Homework & schedules" },
            ].map((node) => (
              <div key={node.label} className="rounded-xl border border-white/10 bg-white/5 p-3.5">
                <MessageSquare className="h-4 w-4 text-emerald-400" />
                <div className="mt-2 font-semibold text-white">{node.label}</div>
                <div className="text-[11px] text-zinc-400">{node.detail}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* SCENE 06: FINANCIAL INTELLIGENCE (Slate)                     */}
      {/* ============================================================ */}
      <section
        id="scene-06"
        className="mx-auto flex min-h-screen max-w-7xl items-center px-5 py-24 sm:px-8"
      >
        <div className="max-w-lg space-y-6 rounded-3xl border border-white/10 bg-[#111315]/82 p-8 text-white backdrop-blur-xl sm:p-10">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-emerald-400">
            Scene 06 — Financial Intelligence
          </p>
          <h2 className="font-editorial text-4xl leading-tight">
            Transparent fee collection and calm financial control.
          </h2>
          <p className="text-sm leading-relaxed text-zinc-300">
            Track class-wise fee structures, partial payments, overdue balances,
            receipts, and automated WhatsApp fee reminders in real time.
          </p>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <CreditCard className="h-4 w-4 text-emerald-400" />
              <div className="mt-2 text-xl font-semibold text-white">94.2%</div>
              <div className="text-[11px] text-zinc-400">On-time fee collection</div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <Sparkles className="h-4 w-4 text-emerald-400" />
              <div className="mt-2 text-xl font-semibold text-white">Automated</div>
              <div className="text-[11px] text-zinc-400">Overdue payment reminders</div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* SCENE 07: ONE CONNECTED ECOSYSTEM (Panoramic Pullback)       */}
      {/* ============================================================ */}
      <section
        id="scene-07"
        className="mx-auto flex min-h-screen max-w-7xl items-center justify-center px-5 py-24 text-center sm:px-8"
      >
        <div className="max-w-3xl space-y-5 rounded-3xl border border-white/10 bg-[#111315]/70 px-8 py-12 text-white backdrop-blur-xl sm:px-14">
          <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-emerald-400">
            Scene 07 — One Connected Ecosystem
          </p>
          <h2 className="font-editorial text-4xl leading-tight sm:text-6xl">
            Every Department. Every Connection. One Intelligent Platform.
          </h2>
          <p className="mx-auto max-w-xl text-sm text-zinc-300">
            Multi-tenant PostgreSQL isolation, school-aware URLs, custom branding,
            and role-specific workspaces for every stakeholder.
          </p>
        </div>
      </section>

      {/* ============================================================ */}
      {/* SCENE 08: FINAL CONVERSION (Golden Hour)                     */}
      {/* ============================================================ */}
      <section
        id="scene-08"
        className="mx-auto flex min-h-[90vh] max-w-7xl items-center justify-center px-5 py-24 text-center sm:px-8"
      >
        <div className="w-full max-w-2xl space-y-7 rounded-3xl border border-black/[0.08] bg-[#F6F5F0]/86 px-8 py-14 shadow-xl backdrop-blur-xl sm:px-14">
          <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-emerald-800">
            Scene 08 — Begin Your Transformation
          </p>
          <h2 className="font-editorial text-4xl leading-tight text-[#111315] sm:text-6xl">
            Build a Smarter Future for Your School.
          </h2>
          <p className="mx-auto max-w-md text-sm text-zinc-600">
            Launch your independent school tenant with our 8-step onboarding wizard
            or book a guided walkthrough with our architects.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/register-school"
              className="inline-flex items-center gap-2 rounded-full bg-[#111315] px-7 py-3.5 text-sm font-medium text-white transition hover:bg-emerald-950"
            >
              Register Your School
              <ArrowRight className="h-4 w-4 text-[#A3E635]" />
            </Link>
            <Link
              href="/book-demo"
              className="inline-flex items-center gap-2 rounded-full border border-black/15 bg-white px-7 py-3.5 text-sm font-medium text-[#111315] transition hover:bg-zinc-50"
            >
              Book a Demo
            </Link>
          </div>
        </div>
      </section>

      <MarketingFooter />
    </div>
  );
}
