"use client";

import { useEffect, useState } from "react";
import { Plus, Phone, Mail, CheckCircle2 } from "lucide-react";

const STATUSES = ["NEW", "CONTACTED", "INTERVIEW_SCHEDULED", "APPROVED", "ENROLLED", "REJECTED"];

export function AdmissionsView() {
  const [admissions, setAdmissions] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    studentName: "",
    applyingClassId: "",
    parentName: "",
    parentPhone: "",
    parentEmail: "",
    notes: "",
  });

  async function load() {
    const [aRes, cRes] = await Promise.all([fetch("/api/admissions"), fetch("/api/classes")]);
    if (aRes.ok) {
      const d = await aRes.json();
      setAdmissions(d.admissions || []);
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
    const res = await fetch("/api/admissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setShowAdd(false);
      setForm({ studentName: "", applyingClassId: "", parentName: "", parentPhone: "", parentEmail: "", notes: "" });
      load();
    }
  }

  async function updateStatus(id: string, status: string) {
    await fetch(`/api/admissions/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    load();
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-zinc-900">Admission Enquiries & Lead Tracking</h2>
          <p className="text-xs text-zinc-500">
            Status updates automatically trigger WhatsApp parent notifications.
          </p>
        </div>
        <button
          onClick={() => setShowAdd(!showAdd)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-lime-400 px-3.5 py-2 text-xs font-semibold text-zinc-900 hover:bg-lime-500"
        >
          <Plus className="h-4 w-4" /> New Enquiry
        </button>
      </div>

      {showAdd && (
        <form onSubmit={handleCreate} className="grid gap-3 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:grid-cols-3">
          <input required placeholder="Student Name" value={form.studentName} onChange={(e) => setForm({ ...form, studentName: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <select value={form.applyingClassId} onChange={(e) => setForm({ ...form, applyingClassId: e.target.value })} className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs">
            <option value="">Applying Class</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>{c.name}-{c.section}</option>
            ))}
          </select>
          <input required placeholder="Parent Name" value={form.parentName} onChange={(e) => setForm({ ...form, parentName: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <input required placeholder="Parent WhatsApp Phone" value={form.parentPhone} onChange={(e) => setForm({ ...form, parentPhone: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <input type="email" placeholder="Parent Email" value={form.parentEmail} onChange={(e) => setForm({ ...form, parentEmail: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <button type="submit" className="rounded-xl bg-zinc-900 px-4 py-2 text-xs font-semibold text-white">Submit & Notify</button>
        </form>
      )}

      <div className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-100 bg-zinc-50/70 text-zinc-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Code / Student</th>
                <th className="px-4 py-3 font-semibold">Class</th>
                <th className="px-4 py-3 font-semibold">Parent Contact</th>
                <th className="px-4 py-3 font-semibold">Notes</th>
                <th className="px-4 py-3 font-semibold">Lead Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {admissions.map((a) => (
                <tr key={a.id} className="hover:bg-zinc-50/50">
                  <td className="px-4 py-3">
                    <div className="font-semibold text-zinc-900">{a.studentName}</div>
                    <div className="font-mono text-[10px] text-zinc-500">{a.enquiryCode}</div>
                  </td>
                  <td className="px-4 py-3 text-zinc-700">
                    {a.applyingClass ? `${a.applyingClass.name}-${a.applyingClass.section}` : "—"}
                  </td>
                  <td className="px-4 py-3 text-zinc-600">
                    <div className="font-medium text-zinc-800">{a.parentName}</div>
                    <div className="flex items-center gap-2 text-[11px]">
                      <span className="inline-flex items-center gap-1"><Phone className="h-3 w-3" /> {a.parentPhone}</span>
                      {a.parentEmail && <span className="inline-flex items-center gap-1"><Mail className="h-3 w-3" /> {a.parentEmail}</span>}
                    </div>
                  </td>
                  <td className="px-4 py-3 max-w-xs truncate text-zinc-500">{a.notes || "—"}</td>
                  <td className="px-4 py-3">
                    <select
                      value={a.status}
                      onChange={(e) => updateStatus(a.id, e.target.value)}
                      className="rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11px] font-semibold text-zinc-800 focus:border-lime-500 focus:outline-none"
                    >
                      {STATUSES.map((st) => (
                        <option key={st} value={st}>{st.replace(/_/g, " ")}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
              {admissions.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-zinc-400">
                    <CheckCircle2 className="mx-auto mb-2 h-6 w-6 text-zinc-300" />
                    No admission enquiries yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
