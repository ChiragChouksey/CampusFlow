"use client";

import { useEffect, useState } from "react";
import { BellRing, CheckCircle2, Plus } from "lucide-react";

export function FeesView({ role }: { role: string }) {
  const [fees, setFees] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [form, setForm] = useState({
    studentId: "",
    title: "",
    category: "TUITION",
    amount: 5500,
    dueDate: new Date(Date.now() + 10 * 86400000).toISOString().slice(0, 10),
  });

  const canManage = role === "SUPER_ADMIN" || role === "SCHOOL_ADMIN";

  async function load() {
    const [fRes, sRes] = await Promise.all([
      fetch("/api/fees"),
      canManage ? fetch("/api/students") : Promise.resolve(null),
    ]);
    if (fRes.ok) setFees((await fRes.json()).feeRecords || []);
    if (sRes && sRes.ok) setStudents((await sRes.json()).students || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function createFee(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/fees", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "CREATE", ...form, amount: Number(form.amount) }),
    });
    if (res.ok) {
      setShowAdd(false);
      load();
    }
  }

  async function recordPayment(feeRecordId: string, balance: number) {
    const res = await fetch("/api/fees", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "RECORD_PAYMENT", feeRecordId, amount: balance, paymentMethod: "UPI" }),
    });
    if (res.ok) {
      setStatusMsg("Demo payment recorded and receipt generated.");
      load();
    }
  }

  async function sendReminders(feeRecordId?: string) {
    const res = await fetch("/api/fees/remind", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(feeRecordId ? { feeRecordId } : {}),
    });
    const d = await res.json();
    if (res.ok) {
      setStatusMsg(`Automated WhatsApp fee reminders sent to ${d.sentCount} parent(s).`);
      load();
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-zinc-900">Fee Management & Reminders</h2>
          <p className="text-xs text-zinc-500">Track paid, pending, and overdue dues with automated WhatsApp reminders.</p>
        </div>
        {canManage && (
          <div className="flex gap-2">
            <button onClick={() => sendReminders()} className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-800 hover:border-lime-400">
              <BellRing className="h-4 w-4 text-lime-600" /> Remind All Pending
            </button>
            <button onClick={() => setShowAdd(!showAdd)} className="inline-flex items-center gap-1.5 rounded-xl bg-lime-400 px-3.5 py-2 text-xs font-semibold text-zinc-900 hover:bg-lime-500">
              <Plus className="h-4 w-4" /> Add Fee Record
            </button>
          </div>
        )}
      </div>

      {statusMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-lime-300 bg-lime-50 px-4 py-2.5 text-xs font-medium text-lime-900">
          <CheckCircle2 className="h-4 w-4 text-lime-600" /> {statusMsg}
        </div>
      )}

      {showAdd && canManage && (
        <form onSubmit={createFee} className="grid gap-3 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:grid-cols-5">
          <select required value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })} className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs">
            <option value="">Select Student</option>
            {students.map((st) => <option key={st.id} value={st.id}>{st.name}</option>)}
          </select>
          <input required placeholder="Fee Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <input type="number" required placeholder="Amount (₹)" value={form.amount} onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <input type="date" required value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <button type="submit" className="rounded-xl bg-zinc-900 px-4 py-2 text-xs font-semibold text-white">Create Fee</button>
        </form>
      )}

      <div className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-100 bg-zinc-50/70 text-zinc-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Student</th>
                <th className="px-4 py-3 font-semibold">Fee Title</th>
                <th className="px-4 py-3 font-semibold">Total / Paid</th>
                <th className="px-4 py-3 font-semibold">Due Date</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                {canManage && <th className="px-4 py-3 font-semibold text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {fees.map((f) => {
                const balance = f.amount - f.paidAmount;
                return (
                  <tr key={f.id} className="hover:bg-zinc-50/50">
                    <td className="px-4 py-3 font-semibold text-zinc-900">
                      {f.student?.name} <span className="text-[11px] font-normal text-zinc-500">({f.student?.class?.name}-{f.student?.class?.section})</span>
                    </td>
                    <td className="px-4 py-3 text-zinc-700">{f.title}</td>
                    <td className="px-4 py-3 font-mono">
                      ₹{f.amount.toLocaleString()} / <span className="text-lime-700 font-semibold">₹{f.paidAmount.toLocaleString()}</span>
                    </td>
                    <td className="px-4 py-3 text-zinc-600">{new Date(f.dueDate).toISOString().slice(0, 10)}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        f.status === "PAID"
                          ? "bg-lime-100 text-lime-800"
                          : f.status === "OVERDUE"
                          ? "bg-red-100 text-red-700"
                          : "bg-amber-100 text-amber-800"
                      }`}>
                        {f.status}
                      </span>
                    </td>
                    {canManage && (
                      <td className="px-4 py-3 text-right space-x-2">
                        {balance > 0 && (
                          <>
                            <button onClick={() => sendReminders(f.id)} className="rounded-lg border border-zinc-200 px-2.5 py-1 text-[11px] font-medium hover:bg-zinc-50">
                              Remind
                            </button>
                            <button onClick={() => recordPayment(f.id, balance)} className="rounded-lg bg-zinc-900 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-zinc-800">
                              Mark Paid
                            </button>
                          </>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
