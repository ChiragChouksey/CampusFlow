"use client";

import { useEffect, useState } from "react";
import { Award, CheckCircle2, FileSpreadsheet, Plus } from "lucide-react";

export function ExaminationsView({ role }: { role: string }) {
  const [exams, setExams] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    classId: "",
    subjectId: "",
    title: "",
    examType: "UNIT_TEST",
    examDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
    startTime: "09:00 AM",
    endTime: "11:00 AM",
    room: "Hall A",
    maxMarks: 100,
    syllabus: "",
  });

  const canManage = role === "SUPER_ADMIN" || role === "SCHOOL_ADMIN" || role === "TEACHER";

  async function load() {
    const [eRes, cRes] = await Promise.all([fetch("/api/examinations"), fetch("/api/classes")]);
    if (eRes.ok) {
      const d = await eRes.json();
      setExams(d.examinations || []);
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

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/examinations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, maxMarks: Number(form.maxMarks) }),
    });
    if (res.ok) {
      setShowAdd(false);
      load();
    }
  }

  async function togglePublish(examinationId: string, current: boolean) {
    await fetch("/api/examinations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ examinationId, resultsPublished: !current }),
    });
    load();
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-zinc-900">Examinations & Timetables</h2>
          <p className="text-xs text-zinc-500">Publishing results automatically notifies parents via WhatsApp.</p>
        </div>
        {canManage && (
          <button onClick={() => setShowAdd(!showAdd)} className="inline-flex items-center gap-1.5 rounded-xl bg-lime-400 px-3.5 py-2 text-xs font-semibold text-zinc-900 hover:bg-lime-500">
            <Plus className="h-4 w-4" /> Schedule Exam
          </button>
        )}
      </div>

      {showAdd && canManage && (
        <form onSubmit={handleCreate} className="grid gap-3 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:grid-cols-3">
          <select required value={form.classId} onChange={(e) => setForm({ ...form, classId: e.target.value, subjectId: "" })} className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs">
            <option value="">Select Class</option>
            {classes.map((c) => <option key={c.id} value={c.id}>{c.name}-{c.section}</option>)}
          </select>
          <select required value={form.subjectId} onChange={(e) => setForm({ ...form, subjectId: e.target.value })} className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs">
            <option value="">Select Subject</option>
            {(selectedClass?.subjects || []).map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <input required placeholder="Exam Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <input type="date" required value={form.examDate} onChange={(e) => setForm({ ...form, examDate: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <input placeholder="Room (e.g. Hall A)" value={form.room} onChange={(e) => setForm({ ...form, room: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <input type="number" placeholder="Max Marks" value={form.maxMarks} onChange={(e) => setForm({ ...form, maxMarks: Number(e.target.value) })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <input placeholder="Syllabus topics..." value={form.syllabus} onChange={(e) => setForm({ ...form, syllabus: e.target.value })} className="sm:col-span-2 rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <button type="submit" className="rounded-xl bg-zinc-900 px-4 py-2 text-xs font-semibold text-white">Create Exam</button>
        </form>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {exams.map((ex) => (
          <div key={ex.id} className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime-100 text-lime-800">
                  <FileSpreadsheet className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-zinc-900">{ex.title}</h3>
                  <p className="text-[11px] text-zinc-500">
                    {ex.class?.name}-{ex.class?.section} • {ex.subject?.name} • Max {ex.maxMarks} Marks
                  </p>
                </div>
              </div>
              <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${ex.resultsPublished ? "bg-lime-100 text-lime-800" : "bg-zinc-100 text-zinc-600"}`}>
                {ex.resultsPublished ? "Results Published" : "Scheduled"}
              </span>
            </div>
            <div className="mt-3 text-xs text-zinc-600 space-y-1">
              <div>Date: <strong>{new Date(ex.examDate).toISOString().slice(0, 10)}</strong> ({ex.startTime} - {ex.endTime}) • {ex.room}</div>
              {ex.syllabus && <div>Syllabus: {ex.syllabus}</div>}
            </div>
            {canManage && (
              <div className="mt-4 flex justify-end border-t border-zinc-100 pt-3">
                <button
                  onClick={() => togglePublish(ex.id, ex.resultsPublished)}
                  className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-[11px] font-semibold text-zinc-800 hover:border-lime-400 hover:bg-lime-50"
                >
                  {ex.resultsPublished ? "Unpublish Results" : "Publish Results & Notify Parents"}
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function MarksheetsView({ role }: { role: string }) {
  const [marks, setMarks] = useState<any[]>([]);
  const [exams, setExams] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [selectedExamId, setSelectedExamId] = useState("");
  const [studentId, setStudentId] = useState("");
  const [marksObtained, setMarksObtained] = useState("");
  const [remarks, setRemarks] = useState("");
  const [savedMsg, setSavedMsg] = useState("");

  const canEdit = role === "SUPER_ADMIN" || role === "SCHOOL_ADMIN" || role === "TEACHER";

  async function load() {
    const [mRes, eRes, sRes] = await Promise.all([
      fetch("/api/marks"),
      fetch("/api/examinations"),
      canEdit ? fetch("/api/students") : Promise.resolve(null),
    ]);
    if (mRes.ok) setMarks((await mRes.json()).marks || []);
    if (eRes.ok) setExams((await eRes.json()).examinations || []);
    if (sRes && sRes.ok) setStudents((await sRes.json()).students || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleEnterMark(e: React.FormEvent) {
    e.preventDefault();
    setSavedMsg("");
    const res = await fetch("/api/marks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        examinationId: selectedExamId,
        entries: [{ studentId, marksObtained: Number(marksObtained), remarks }],
      }),
    });
    if (res.ok) {
      setSavedMsg("Mark saved and grade calculated!");
      setMarksObtained("");
      setRemarks("");
      load();
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold text-zinc-900">Marksheets & Report Cards</h2>
        <p className="text-xs text-zinc-500">
          {canEdit ? "Enter subject-wise marks and generate student report cards." : "View published examination marks and teacher remarks."}
        </p>
      </div>

      {canEdit && (
        <form onSubmit={handleEnterMark} className="grid gap-3 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:grid-cols-5">
          {savedMsg && (
            <div className="sm:col-span-5 flex items-center gap-1.5 text-xs font-medium text-lime-700">
              <CheckCircle2 className="h-4 w-4" /> {savedMsg}
            </div>
          )}
          <select required value={selectedExamId} onChange={(e) => setSelectedExamId(e.target.value)} className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs">
            <option value="">Select Examination</option>
            {exams.map((ex) => (
              <option key={ex.id} value={ex.id}>{ex.title} ({ex.class?.name}-{ex.class?.section})</option>
            ))}
          </select>
          <select required value={studentId} onChange={(e) => setStudentId(e.target.value)} className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs">
            <option value="">Select Student</option>
            {students.map((st) => (
              <option key={st.id} value={st.id}>{st.name} ({st.class?.name}-{st.class?.section})</option>
            ))}
          </select>
          <input type="number" required min={0} placeholder="Marks Obtained" value={marksObtained} onChange={(e) => setMarksObtained(e.target.value)} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <input placeholder="Teacher Remarks" value={remarks} onChange={(e) => setRemarks(e.target.value)} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <button type="submit" className="rounded-xl bg-lime-400 px-4 py-2 text-xs font-semibold text-zinc-900 hover:bg-lime-500">Save Marks</button>
        </form>
      )}

      <div className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-100 bg-zinc-50/70 text-zinc-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Student</th>
                <th className="px-4 py-3 font-semibold">Examination & Subject</th>
                <th className="px-4 py-3 font-semibold">Score</th>
                <th className="px-4 py-3 font-semibold">Grade</th>
                <th className="px-4 py-3 font-semibold">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {marks.map((m) => (
                <tr key={m.id} className="hover:bg-zinc-50/50">
                  <td className="px-4 py-3 font-semibold text-zinc-900">
                    {m.student?.name} <span className="text-[11px] font-normal text-zinc-500">({m.student?.class?.name}-{m.student?.class?.section})</span>
                  </td>
                  <td className="px-4 py-3 text-zinc-700">
                    {m.examination?.title} • <span className="font-medium">{m.examination?.subject?.name}</span>
                  </td>
                  <td className="px-4 py-3 font-mono font-semibold text-zinc-900">
                    {m.marksObtained} / {m.examination?.maxMarks}
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1 rounded-full bg-lime-100 px-2.5 py-0.5 font-bold text-lime-800">
                      <Award className="h-3 w-3" /> {m.grade}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-zinc-500">{m.remarks || "—"}</td>
                </tr>
              ))}
              {marks.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-zinc-400">No published marks available yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
