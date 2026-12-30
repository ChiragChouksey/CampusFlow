"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GraduationCap, Lock, Mail, ArrowRight, Shield } from "lucide-react";

const DEMO_ACCOUNTS = [
  {
    role: "Super Admin",
    email: "superadmin@edupulse.ai",
    desc: "Manage all schools & platform analytics",
  },
  {
    role: "School Admin",
    email: "admin@greenfield.edu",
    desc: "Full school operations, fees, admissions & WhatsApp",
  },
  {
    role: "Teacher",
    email: "priya.sharma@greenfield.edu",
    desc: "Classes, homework uploads & marks entry",
  },
  {
    role: "Parent",
    email: "anita.kapoor@parent.com",
    desc: "Children's homework, marks, fees & AI chat",
  },
  {
    role: "Student",
    email: "aarav.kapoor@greenfield.edu",
    desc: "Personal timetable, homework, marks & library",
  },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function signIn(loginEmail: string, loginPassword: string) {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid credentials");
        setLoading(false);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4 py-12">
      <div className="grid w-full max-w-4xl gap-8 lg:grid-cols-2">
        {/* Login Form */}
        <div className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
          <Link href="/" className="mb-6 inline-flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime-400 text-zinc-900">
              <GraduationCap className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold text-zinc-900">EduPulse AI</span>
          </Link>

          <h1 className="text-2xl font-bold text-zinc-900">Welcome back</h1>
          <p className="mt-1 text-sm text-zinc-500">
            Sign in to access your role-based school portal.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              signIn(email, password);
            }}
            className="mt-6 space-y-4"
          >
            {error && (
              <div className="rounded-xl bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
                {error}
              </div>
            )}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 h-4 w-4 text-zinc-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@school.edu"
                  className="w-full rounded-xl border border-zinc-200 py-2.5 pl-10 pr-3.5 text-sm focus:border-lime-500 focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 h-4 w-4 text-zinc-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-zinc-200 py-2.5 pl-10 pr-3.5 text-sm focus:border-lime-500 focus:outline-none"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-900 py-3 text-sm font-semibold text-white hover:bg-zinc-800 disabled:opacity-60 transition"
            >
              {loading ? "Signing in..." : "Sign In"} <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-zinc-500">
            New parent?{" "}
            <Link href="/register" className="font-semibold text-lime-700 hover:underline">
              Create Parent Account
            </Link>
          </p>
        </div>

        {/* One-Click Demo Role Access */}
        <div className="flex flex-col justify-center rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <Shield className="h-4 w-4 text-lime-600" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-900">
              Quick Demo Access
            </h2>
          </div>
          <p className="mb-5 text-xs text-zinc-500">
            Click any role below to sign in instantly with seeded PostgreSQL data
            (Password: <code className="rounded bg-zinc-100 px-1.5 py-0.5">Demo@1234</code>).
          </p>

          <div className="space-y-3">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.email}
                type="button"
                disabled={loading}
                onClick={() => {
                  setEmail(acc.email);
                  setPassword("Demo@1234");
                  signIn(acc.email, "Demo@1234");
                }}
                className="flex w-full items-center justify-between rounded-2xl border border-zinc-200 bg-[#F8FAFC] p-4 text-left hover:border-lime-400 hover:bg-lime-50/50 transition"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-zinc-900">{acc.role}</span>
                    <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-mono text-zinc-500 border border-zinc-200">
                      {acc.email}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-zinc-500">{acc.desc}</p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-zinc-400" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
