"use client";

import { useEffect, useState } from "react";
import { BookOpen, Download, Paperclip, Plus, School, Upload } from "lucide-react";

export function ClassesView({ role }: { role: string }) {
  const [classes, setClasses] = useState<any[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);
  const [showAddClass, setShowAddClass] = useState(false);
  const [showAddSubj, setShowAddSubj] = useState(false);
  const [classForm, setClassForm] = useState({ name: "", section: "A", monthlyFee: 5000, annualFee: 15000, classTeacherId: "" });
  const [subjForm, setSubjForm] = useState({ classId: "", name: "", code: "", teacherId: "" });

  const canManage = role === "SUPER_ADMIN" || role === "SCHOOL_ADMIN";

  async function load() {
    const [cRes, tRes] = await Promise.all([
      fetch("/api/classes"),
      canManage ? fetch("/api/teachers") : Promise.resolve(null),
    ]);
    if (cRes.ok) {
      const d = await cRes.json();
      setClasses(d.classes || []);
    }
    if (tRes && tRes.ok) {
      const t = await tRes.json();
      setTeachers(t.teachers || []);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function createClass(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/classes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "CLASS", ...classForm, monthlyFee: Number(classForm.monthlyFee), annualFee: Number(classForm.annualFee) }),
    });
    if (res.ok) {
      setShowAddClass(false);
      load();
    }
  }

  async function createSubject(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/classes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "SUBJECT", ...subjForm }),
    });
    if (res.ok) {
      setShowAddSubj(false);
      load();
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-zinc-900">Classes & Subjects</h2>
          <p className="text-xs text-zinc-500">Class-wise fee structure, class teachers, and assigned subjects.</p>
        </div>
        {canManage && (
          <div className="flex gap-2">
            <button onClick={() => setShowAddSubj(!showAddSubj)} className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-800 hover:bg-zinc-50">
              <Plus className="h-4 w-4" /> Add Subject
            </button>
            <button onClick={() => setShowAddClass(!showAddClass)} className="inline-flex items-center gap-1.5 rounded-xl bg-lime-400 px-3.5 py-2 text-xs font-semibold text-zinc-900 hover:bg-lime-500">
              <Plus className="h-4 w-4" /> Add Class
            </button>
          </div>
        )}
      </div>

      {showAddClass && (
        <form onSubmit={createClass} className="grid gap-3 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:grid-cols-5">
          <input required placeholder="Class (e.g. Grade 7)" value={classForm.name} onChange={(e) => setClassForm({ ...classForm, name: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <input required placeholder="Section (A)" value={classForm.section} onChange={(e) => setClassForm({ ...classForm, section: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <input type="number" required placeholder="Monthly Fee" value={classForm.monthlyFee} onChange={(e) => setClassForm({ ...classForm, monthlyFee: Number(e.target.value) })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <select value={classForm.classTeacherId} onChange={(e) => setClassForm({ ...classForm, classTeacherId: e.target.value })} className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs">
            <option value="">Class Teacher</option>
            {teachers.map((t) => <option key={t.id} value={t.id}>{t.user?.name}</option>)}
          </select>
          <button type="submit" className="rounded-xl bg-zinc-900 px-4 py-2 text-xs font-semibold text-white">Save Class</button>
        </form>
      )}

      {showAddSubj && (
        <form onSubmit={createSubject} className="grid gap-3 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:grid-cols-5">
          <select required value={subjForm.classId} onChange={(e) => setSubjForm({ ...subjForm, classId: e.target.value })} className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs">
            <option value="">Select Class</option>
            {classes.map((c) => <option key={c.id} value={c.id}>{c.name}-{c.section}</option>)}
          </select>
          <input required placeholder="Subject Name" value={subjForm.name} onChange={(e) => setSubjForm({ ...subjForm, name: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <input required placeholder="Code (e.g. PHY-9A)" value={subjForm.code} onChange={(e) => setSubjForm({ ...subjForm, code: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <select value={subjForm.teacherId} onChange={(e) => setSubjForm({ ...subjForm, teacherId: e.target.value })} className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs">
            <option value="">Assign Teacher</option>
            {teachers.map((t) => <option key={t.id} value={t.id}>{t.user?.name}</option>)}
          </select>
          <button type="submit" className="rounded-xl bg-zinc-900 px-4 py-2 text-xs font-semibold text-white">Save Subject</button>
        </form>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {classes.map((c) => (
          <div key={c.id} className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime-100 text-lime-800">
                  <School className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-zinc-900">{c.name} - {c.section}</h3>
                  <p className="text-[11px] text-zinc-500">Class Teacher: {c.classTeacher?.user?.name || "Unassigned"}</p>
                </div>
              </div>
              <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-700">
                {c._count?.students ?? 0} Students
              </span>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3 text-xs text-zinc-600">
              <span>Monthly Fee: <strong>₹{c.monthlyFee?.toLocaleString()}</strong></span>
              <span>Annual: <strong>₹{c.annualFee?.toLocaleString()}</strong></span>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {(c.subjects || []).map((s: any) => (
                <span key={s.id} className="rounded-md bg-lime-50 border border-lime-200 px-2 py-0.5 text-[10px] font-medium text-lime-900">
                  {s.name}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function HomeworkView({ role }: { role: string }) {
  const [homeworks, setHomeworks] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [attachments, setAttachments] = useState<any[]>([]);
  const [statusMsg, setStatusMsg] = useState("");
  const [form, setForm] = useState({
    classId: "",
    subjectId: "",
    title: "",
    description: "",
    dueDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    notifyParents: true,
  });

  const canPublish = role === "SUPER_ADMIN" || role === "SCHOOL_ADMIN" || role === "TEACHER";

  async function load() {
    const [hRes, cRes] = await Promise.all([fetch("/api/homework"), fetch("/api/classes")]);
    if (hRes.ok) {
      const d = await hRes.json();
      setHomeworks(d.homeworks || []);
    }
    if (cRes.ok) {
      const c = await cRes.json();
      setClasses(c.classes || []);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const selectedClass = classes.find((c) => c.id === form.classId);

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    setUploading(false);
    if (res.ok) {
      setAttachments((prev) => [...prev, data]);
    } else {
      setStatusMsg(data.error || "Upload failed");
    }
  }

  async function handlePublish(e: React.FormEvent) {
    e.preventDefault();
    setStatusMsg("");
    const res = await fetch("/api/homework", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, attachments }),
    });
    const d = await res.json();
    if (res.ok) {
      setShowAdd(false);
      setAttachments([]);
      setForm({ classId: "", subjectId: "", title: "", description: "", dueDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10), notifyParents: true });
      setStatusMsg(`Homework published! ${d.notificationsSent || 0} parent WhatsApp alerts triggered.`);
      load();
    } else {
      setStatusMsg(d.error || "Failed to publish homework");
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-zinc-900">Daily Homework & Worksheets</h2>
          <p className="text-xs text-zinc-500">
            {canPublish ? "Publish assignments with attachments and notify parents via WhatsApp." : "View your children's daily homework and download worksheets."}
          </p>
        </div>
        {canPublish && (
          <button onClick={() => setShowAdd(!showAdd)} className="inline-flex items-center gap-1.5 rounded-xl bg-lime-400 px-3.5 py-2 text-xs font-semibold text-zinc-900 hover:bg-lime-500">
            <Plus className="h-4 w-4" /> Publish Homework
          </button>
        )}
      </div>

      {statusMsg && (
        <div className="rounded-xl border border-lime-300 bg-lime-50 px-4 py-2.5 text-xs font-medium text-lime-900">
          {statusMsg}
        </div>
      )}

      {showAdd && canPublish && (
        <form onSubmit={handlePublish} className="grid gap-3 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:grid-cols-2">
          <select required value={form.classId} onChange={(e) => setForm({ ...form, classId: e.target.value, subjectId: "" })} className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs">
            <option value="">Select Class</option>
            {classes.map((c) => <option key={c.id} value={c.id}>{c.name}-{c.section}</option>)}
          </select>
          <select required value={form.subjectId} onChange={(e) => setForm({ ...form, subjectId: e.target.value })} className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs">
            <option value="">Select Subject</option>
            {(selectedClass?.subjects || []).map((s: any) => (
              <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
            ))}
          </select>
          <input required placeholder="Homework Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <input type="date" required value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <textarea required rows={2} placeholder="Detailed instructions..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="sm:col-span-2 rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-100">
              <Upload className="h-3.5 w-3.5" />
              {uploading ? "Uploading..." : "Attach PDF / Image / Doc"}
              <input type="file" className="hidden" onChange={handleFileUpload} />
            </label>
            <label className="flex items-center gap-2 text-xs text-zinc-700">
              <input type="checkbox" checked={form.notifyParents} onChange={(e) => setForm({ ...form, notifyParents: e.target.checked })} className="accent-lime-500" />
              Notify parents via WhatsApp
            </label>
            <button type="submit" className="rounded-xl bg-zinc-900 px-4 py-2 text-xs font-semibold text-white">Publish Homework</button>
          </div>
          {attachments.length > 0 && (
            <div className="sm:col-span-2 flex flex-wrap gap-2">
              {attachments.map((att, i) => (
                <span key={i} className="inline-flex items-center gap-1 rounded-lg bg-lime-50 px-2.5 py-1 text-[11px] font-medium text-lime-900 border border-lime-200">
                  <Paperclip className="h-3 w-3" /> {att.fileName}
                </span>
              ))}
            </div>
          )}
        </form>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {homeworks.map((h) => (
          <div key={h.id} className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime-100 text-lime-800">
                  <BookOpen className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-zinc-900">{h.title}</h3>
                  <p className="text-[11px] text-zinc-500">
                    {h.class?.name}-{h.class?.section} • {h.subject?.name} • By {h.teacher?.user?.name}
                  </p>
                </div>
              </div>
              <span className="shrink-0 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[10px] font-semibold text-amber-800">
                Due {new Date(h.dueDate).toISOString().slice(0, 10)}
              </span>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-zinc-600">{h.description}</p>
            {h.attachments?.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2 border-t border-zinc-100 pt-3">
                {h.attachments.map((att: any) => (
                  <a
                    key={att.id}
                    href={att.fileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11px] font-medium text-zinc-700 hover:border-lime-400 hover:bg-lime-50"
                  >
                    <Download className="h-3 w-3" /> {att.fileName}
                  </a>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
