"use client";

import { useEffect, useState } from "react";
import { Plus, Search, Users, UserCheck } from "lucide-react";

export function StudentsView({ role }: { role: string }) {
  const [students, setStudents] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    name: "",
    classId: "",
    rollNumber: "",
    admissionNumber: "",
    parentName: "",
    parentEmail: "",
    parentPhone: "",
  });
  const [msg, setMsg] = useState("");

  const canManage = role === "SUPER_ADMIN" || role === "SCHOOL_ADMIN";

  async function load() {
    const [sRes, cRes] = await Promise.all([fetch("/api/students"), fetch("/api/classes")]);
    if (sRes.ok) {
      const d = await sRes.json();
      setStudents(d.students || []);
    }
    if (cRes.ok) {
      const c = await cRes.json();
      setClasses(c.classes || []);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    const res = await fetch("/api/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const d = await res.json();
    if (res.ok) {
      setShowAdd(false);
      setForm({ name: "", classId: "", rollNumber: "", admissionNumber: "", parentName: "", parentEmail: "", parentPhone: "" });
      load();
    } else {
      setMsg(d.error || "Failed to add student");
    }
  }

  const filtered = students.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.admissionNumber.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-zinc-900">
            {role === "PARENT" ? "My Children" : "Students Directory"}
          </h2>
          <p className="text-xs text-zinc-500">
            {role === "PARENT"
              ? "Strictly scoped to your linked children."
              : "Manage enrolled students and parent contacts."}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student..."
              className="rounded-xl border border-zinc-200 bg-white py-2 pl-9 pr-3 text-xs focus:border-lime-500 focus:outline-none"
            />
          </div>
          {canManage && (
            <button
              onClick={() => setShowAdd(!showAdd)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-lime-400 px-3.5 py-2 text-xs font-semibold text-zinc-900 hover:bg-lime-500"
            >
              <Plus className="h-4 w-4" /> Add Student
            </button>
          )}
        </div>
      </div>

      {showAdd && canManage && (
        <form onSubmit={handleCreate} className="grid gap-3 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:grid-cols-3">
          {msg && <div className="sm:col-span-3 text-xs text-red-600">{msg}</div>}
          <input required placeholder="Student Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <select required value={form.classId} onChange={(e) => setForm({ ...form, classId: e.target.value })} className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs">
            <option value="">Select Class</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>{c.name}-{c.section}</option>
            ))}
          </select>
          <input required placeholder="Admission No (e.g. GIA-2026-11)" value={form.admissionNumber} onChange={(e) => setForm({ ...form, admissionNumber: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <input required placeholder="Roll Number" value={form.rollNumber} onChange={(e) => setForm({ ...form, rollNumber: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <input required placeholder="Parent Name" value={form.parentName} onChange={(e) => setForm({ ...form, parentName: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <input required type="email" placeholder="Parent Email" value={form.parentEmail} onChange={(e) => setForm({ ...form, parentEmail: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <input required placeholder="Parent WhatsApp Phone" value={form.parentPhone} onChange={(e) => setForm({ ...form, parentPhone: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <div className="sm:col-span-2 flex justify-end gap-2">
            <button type="button" onClick={() => setShowAdd(false)} className="rounded-xl border border-zinc-200 px-4 py-2 text-xs font-medium">Cancel</button>
            <button type="submit" className="rounded-xl bg-zinc-900 px-4 py-2 text-xs font-semibold text-white">Save Student</button>
          </div>
        </form>
      )}

      <div className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-100 bg-zinc-50/70 text-zinc-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Student</th>
                <th className="px-4 py-3 font-semibold">Class</th>
                <th className="px-4 py-3 font-semibold">Admission / Roll</th>
                <th className="px-4 py-3 font-semibold">Parent</th>
                <th className="px-4 py-3 font-semibold">Attendance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filtered.map((s) => (
                <tr key={s.id} className="hover:bg-zinc-50/50">
                  <td className="px-4 py-3 font-semibold text-zinc-900">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-lime-600" />
                      {s.name}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-zinc-700">{s.class?.name}-{s.class?.section}</td>
                  <td className="px-4 py-3 font-mono text-zinc-600">{s.admissionNumber} • {s.rollNumber}</td>
                  <td className="px-4 py-3 text-zinc-600">
                    {s.parent?.user?.name} ({s.parent?.user?.phone})
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-lime-100 px-2.5 py-0.5 font-semibold text-lime-800">
                      {s.attendanceRate}%
                    </span>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-zinc-400">No students found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function TeachersView({ role }: { role: string }) {
  const [teachers, setTeachers] = useState<any[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", employeeId: "", specialization: "", qualification: "" });

  async function load() {
    const res = await fetch("/api/teachers");
    if (res.ok) {
      const d = await res.json();
      setTeachers(d.teachers || []);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/teachers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setShowAdd(false);
      setForm({ name: "", email: "", phone: "", employeeId: "", specialization: "", qualification: "" });
      load();
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-zinc-900">Faculty & Teachers</h2>
          <p className="text-xs text-zinc-500">Manage teachers, subjects, and class assignments.</p>
        </div>
        {(role === "SUPER_ADMIN" || role === "SCHOOL_ADMIN") && (
          <button
            onClick={() => setShowAdd(!showAdd)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-lime-400 px-3.5 py-2 text-xs font-semibold text-zinc-900 hover:bg-lime-500"
          >
            <Plus className="h-4 w-4" /> Add Teacher
          </button>
        )}
      </div>

      {showAdd && (
        <form onSubmit={handleCreate} className="grid gap-3 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:grid-cols-3">
          <input required placeholder="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <input required type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <input required placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <input required placeholder="Employee ID (e.g. TCH-105)" value={form.employeeId} onChange={(e) => setForm({ ...form, employeeId: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <input placeholder="Specialization" value={form.specialization} onChange={(e) => setForm({ ...form, specialization: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <button type="submit" className="rounded-xl bg-zinc-900 px-4 py-2 text-xs font-semibold text-white">Save Teacher</button>
        </form>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {teachers.map((t) => (
          <div key={t.id} className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime-100 text-lime-800">
                  <UserCheck className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-zinc-900">{t.user?.name}</h3>
                  <p className="text-xs text-zinc-500">{t.specialization || "Faculty"}</p>
                </div>
              </div>
              <span className="rounded-md bg-zinc-100 px-2 py-0.5 font-mono text-[10px] text-zinc-600">{t.employeeId}</span>
            </div>
            <div className="mt-4 space-y-1 text-xs text-zinc-600">
              <div>Email: {t.user?.email}</div>
              <div>Phone: {t.user?.phone}</div>
              <div>Subjects: {t.subjects?.map((s: any) => s.name).join(", ") || "—"}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
