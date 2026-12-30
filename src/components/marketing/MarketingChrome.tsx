"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { GraduationCap, Menu, X, ArrowUpRight } from "lucide-react";

const LINKS = [
  { href: "/features", label: "Features" },
  { href: "/solutions", label: "Solutions" },
  { href: "/modules", label: "Modules" },
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function MarketingNav({ transparent = false }: { transparent?: boolean }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const solid = !transparent || scrolled || open;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        solid
          ? "border-b border-black/[0.06] bg-[#F6F5F0]/85 backdrop-blur-xl"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#111315] text-[#A3E635] transition group-hover:scale-105">
            <GraduationCap className="h-4 w-4" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-semibold tracking-tight text-[#111315]">
              EduPulse
            </span>
            <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-zinc-500">
              Campus ERP
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-8 text-[13px] font-medium text-zinc-600 lg:flex">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="transition-colors hover:text-[#111315]"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-4 lg:flex">
          <Link
            href="/login"
            className="text-[13px] font-medium text-zinc-700 transition hover:text-[#111315]"
          >
            Existing School Login
          </Link>
          <Link
            href="/book-demo"
            className="rounded-full border border-black/15 bg-white/70 px-4 py-2 text-[12px] font-medium text-[#111315] backdrop-blur-sm transition hover:bg-white"
          >
            Book a Demo
          </Link>
          <Link
            href="/register-school"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#111315] px-4 py-2 text-[12px] font-medium text-white transition hover:bg-emerald-950"
          >
            Register Your School
            <ArrowUpRight className="h-3.5 w-3.5 text-[#A3E635]" />
          </Link>
        </div>

        <button
          onClick={() => setOpen(!open)}
          aria-label="Toggle navigation"
          className="rounded-lg border border-black/10 bg-white/70 p-2 text-[#111315] backdrop-blur-sm lg:hidden"
        >
          {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-black/5 bg-[#F6F5F0] px-5 py-5 space-y-2 lg:hidden">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block rounded-lg px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-black/5"
            >
              {l.label}
            </Link>
          ))}
          <div className="pt-3 flex flex-col gap-2">
            <Link
              href="/login"
              onClick={() => setOpen(false)}
              className="rounded-full border border-black/15 py-2.5 text-center text-sm font-medium text-[#111315]"
            >
              Existing School Login
            </Link>
            <Link
              href="/register-school"
              onClick={() => setOpen(false)}
              className="rounded-full bg-[#111315] py-2.5 text-center text-sm font-medium text-white"
            >
              Register Your School
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

export function MarketingFooter() {
  return (
    <footer className="relative z-10 border-t border-black/[0.08] bg-[#111315] text-zinc-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 md:grid-cols-4">
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#A3E635] text-[#111315]">
              <GraduationCap className="h-4 w-4" />
            </div>
            <span className="text-sm font-semibold tracking-tight text-white">
              EduPulse Campus ERP
            </span>
          </div>
          <p className="text-xs leading-relaxed text-zinc-400">
            Contemporary multi-tenant School ERP architecture unifying administration,
            academics, finance, and automated parent communication.
          </p>
        </div>

        <div>
          <h4 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-zinc-500">
            Platform
          </h4>
          <ul className="mt-4 space-y-2.5 text-xs">
            <li><Link href="/features" className="hover:text-white transition">Features</Link></li>
            <li><Link href="/modules" className="hover:text-white transition">ERP Modules</Link></li>
            <li><Link href="/solutions" className="hover:text-white transition">Solutions</Link></li>
            <li><Link href="/pricing" className="hover:text-white transition">Pricing</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-zinc-500">
            Experience
          </h4>
          <ul className="mt-4 space-y-2.5 text-xs">
            <li><Link href="/about" className="hover:text-white transition">About Us</Link></li>
            <li><Link href="/book-demo" className="hover:text-white transition">Book a Demo</Link></li>
            <li><Link href="/contact" className="hover:text-white transition">Contact</Link></li>
            <li>
              <Link href="/school/greenfield-international" className="hover:text-white transition">
                Greenfield Academy Portal
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-zinc-500">
            Access
          </h4>
          <ul className="mt-4 space-y-2.5 text-xs">
            <li>
              <Link href="/register-school" className="font-medium text-[#A3E635] hover:underline">
                Register Your School
              </Link>
            </li>
            <li><Link href="/login" className="hover:text-white transition">Existing School Login</Link></li>
            <li><Link href="/register" className="hover:text-white transition">Parent Registration</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-6 text-center text-[11px] tracking-wide text-zinc-500">
        © 2026 EduPulse AI — Architectural Multi-Tenant School ERP Platform.
      </div>
    </footer>
  );
}
