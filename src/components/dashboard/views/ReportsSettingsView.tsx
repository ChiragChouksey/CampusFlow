"use client";

import { useEffect, useState } from "react";
import { Building2, CheckCircle2, Plus } from "lucide-react";

export function SchoolsView() {
  const [schools, setSchools] = useState<any[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: "", code: "", address: "", city: "", state: "", phone: "", email: "", adminName: "", adminEmail: "" });

  async function load() {
    const res = await fetch("/api/schools");
    if (res.ok) setSchools((await res.json()).schools || []);
  }
  useEffect(() => { load(); }, []);

  async function createSchool(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/schools", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    if (res.ok) { setShowAdd(false); load(); }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-zinc-900">Platform Schools Management</h2>
          <p className="text-xs text-zinc-500">Super Admin control over onboarded schools and administrators.</p>
        </div>
        <button onClick={() => setShowAdd(!showAdd)} className="inline-flex items-center gap-1.5 rounded-xl bg-lime-400 px-3.5 py-2 text-xs font-semibold text-zinc-900">
          <Plus className="h-4 w-4" /> Onboard School
        </button>
      </div>

      {showAdd && (
        <form onSubmit={createSchool} className="grid gap-3 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:grid-cols-3">
          <input required placeholder="School Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <input required placeholder="Code (e.g. DPS-003)" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <input required placeholder="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <input required placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <input required placeholder="State" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <input required placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <input required type="email" placeholder="School Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <input placeholder="Admin Name (optional)" value={form.adminName} onChange={(e) => setForm({ ...form, adminName: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <input type="email" placeholder="Admin Email (optional)" value={form.adminEmail} onChange={(e) => setForm({ ...form, adminEmail: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <button type="submit" className="sm:col-span-3 rounded-xl bg-zinc-900 px-4 py-2 text-xs font-semibold text-white">Create School</button>
        </form>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {schools.map((s) => (
          <div key={s.id} className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime-100 text-lime-800">
                  <Building2 className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-zinc-900">{s.name}</h3>
                  <p className="text-xs text-zinc-500">{s.city}, {s.state} • {s.code}</p>
                </div>
              </div>
              <span className="rounded-full bg-lime-100 px-2.5 py-0.5 text-[10px] font-bold text-lime-800">Active</span>
            </div>
            <div className="mt-4 grid grid-cols-4 gap-2 border-t border-zinc-100 pt-3 text-center text-xs">
              <div><div className="font-bold text-zinc-900">{s._count?.students ?? 0}</div><div className="text-[10px] text-zinc-500">Students</div></div>
              <div><div className="font-bold text-zinc-900">{s._count?.teachers ?? 0}</div><div className="text-[10px] text-zinc-500">Teachers</div></div>
              <div><div className="font-bold text-zinc-900">{s._count?.classes ?? 0}</div><div className="text-[10px] text-zinc-500">Classes</div></div>
              <div><div className="font-bold text-zinc-900">{s._count?.admissions ?? 0}</div><div className="text-[10px] text-zinc-500">Admissions</div></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ReportsView() {
  const [data, setData] = useState<any>(null);
  useEffect(() => {
    fetch("/api/dashboard").then((r) => r.json()).then(setData);
  }, []);

  if (!data) return null;
  const kpis = data.kpis || {};

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold text-zinc-900">Executive Reports & Analytics</h2>
        <p className="text-xs text-zinc-500">Real-time database summary across academics, fees, and admissions.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
          <div className="text-xs text-zinc-500">Collected Revenue</div>
          <div className="mt-1 text-2xl font-bold text-lime-700">₹{(kpis.collectedFeesAmount ?? 0).toLocaleString()}</div>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
          <div className="text-xs text-zinc-500">Pending Dues</div>
          <div className="mt-1 text-2xl font-bold text-amber-600">₹{(kpis.pendingFeesAmount ?? 0).toLocaleString()}</div>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
          <div className="text-xs text-zinc-500">Active Enrollment</div>
          <div className="mt-1 text-2xl font-bold text-zinc-900">{kpis.totalStudents ?? 0} Students</div>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
          <div className="text-xs text-zinc-500">Admission Leads</div>
          <div className="mt-1 text-2xl font-bold text-zinc-900">{kpis.totalAdmissions ?? 0} Enquiries</div>
        </div>
      </div>
    </div>
  );
}

export function SettingsView({ role }: { role: string }) {
  const [school, setSchool] = useState<any>(null);
  const [consent, setConsent] = useState<boolean>(true);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((d) => {
        if (d.school) setSchool(d.school);
        if (typeof d.parentConsent === "boolean") setConsent(d.parentConsent);
      });
  }, []);

  async function saveSchool(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        schoolId: school.id,
        timings: school.timings,
        transportInfo: school.transportInfo,
        admissionProcess: school.admissionProcess,
        phone: school.phone,
        email: school.email,
      }),
    });
    if (res.ok) setSaved(true);
  }

  async function toggleConsent(val: boolean) {
    setConsent(val);
    await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ whatsappConsent: val }),
    });
    setSaved(true);
  }

  return (
    <div className="max-w-2xl space-y-5">
      <div>
        <h2 className="text-lg font-bold text-zinc-900">Settings & Knowledge Base</h2>
        <p className="text-xs text-zinc-500">
          Updates here are immediately used by the AI School Assistant and WhatsApp notifications.
        </p>
      </div>

      {saved && (
        <div className="flex items-center gap-2 rounded-xl border border-lime-300 bg-lime-50 px-4 py-2.5 text-xs font-medium text-lime-900">
          <CheckCircle2 className="h-4 w-4 text-lime-600" /> Settings saved!
        </div>
      )}

      {role === "PARENT" && (
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
          <h3 className="text-sm font-bold text-zinc-900">WhatsApp Notification Consent</h3>
          <p className="mt-1 text-xs text-zinc-500">Opt in or out of automated WhatsApp homework, fee, and exam alerts.</p>
          <label className="mt-4 flex items-center gap-3 text-xs font-medium text-zinc-800">
            <input type="checkbox" checked={consent} onChange={(e) => toggleConsent(e.target.checked)} className="h-4 w-4 accent-lime-500" />
            Receive automated WhatsApp updates from school
          </label>
        </div>
      )}

      {(role === "SUPER_ADMIN" || role === "SCHOOL_ADMIN") && school && (
        <form onSubmit={saveSchool} className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-700">School Timings</label>
            <input value={school.timings || ""} onChange={(e) => setSchool({ ...school, timings: e.target.value })} className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-700">Transport Facilities</label>
            <textarea rows={2} value={school.transportInfo || ""} onChange={(e) => setSchool({ ...school, transportInfo: e.target.value })} className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-700">Admission Process</label>
            <textarea rows={2} value={school.admissionProcess || ""} onChange={(e) => setSchool({ ...school, admissionProcess: e.target.value })} className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">Contact Phone</label>
              <input value={school.phone || ""} onChange={(e) => setSchool({ ...school, phone: e.target.value })} className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">Contact Email</label>
              <input value={school.email || ""} onChange={(e) => setSchool({ ...school, email: e.target.value })} className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
            </div>
          </div>
          <button type="submit" className="rounded-xl bg-zinc-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-zinc-800">Save School Settings</button>
        </form>
      )}
    </div>
  );
}
