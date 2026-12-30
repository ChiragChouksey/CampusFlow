"use client";

import { useEffect, useState } from "react";
import { Bell, Calendar, Handshake, MessageSquare, Plus, Send, ShieldCheck } from "lucide-react";

export function NoticesView({ role }: { role: string }) {
  const [notices, setNotices] = useState<any[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ title: "", content: "", category: "GENERAL", targetAudience: "ALL", notifyWhatsApp: true });
  const canPublish = role === "SUPER_ADMIN" || role === "SCHOOL_ADMIN";

  async function load() {
    const res = await fetch("/api/notices");
    if (res.ok) setNotices((await res.json()).notices || []);
  }
  useEffect(() => { load(); }, []);

  async function handlePublish(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/notices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setShowAdd(false);
      setForm({ title: "", content: "", category: "GENERAL", targetAudience: "ALL", notifyWhatsApp: true });
      load();
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-zinc-900">School Notices & Announcements</h2>
          <p className="text-xs text-zinc-500">Audience-scoped announcements with instant WhatsApp delivery.</p>
        </div>
        {canPublish && (
          <button onClick={() => setShowAdd(!showAdd)} className="inline-flex items-center gap-1.5 rounded-xl bg-lime-400 px-3.5 py-2 text-xs font-semibold text-zinc-900 hover:bg-lime-500">
            <Plus className="h-4 w-4" /> Publish Notice
          </button>
        )}
      </div>

      {showAdd && canPublish && (
        <form onSubmit={handlePublish} className="grid gap-3 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:grid-cols-3">
          <input required placeholder="Notice Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs">
            {["GENERAL", "HOLIDAY", "EXAM", "FEE", "PTM", "EVENT", "URGENT"].map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={form.targetAudience} onChange={(e) => setForm({ ...form, targetAudience: e.target.value })} className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs">
            {["ALL", "PARENTS", "TEACHERS"].map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
          <textarea required rows={2} placeholder="Notice content..." value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} className="sm:col-span-3 rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <div className="sm:col-span-3 flex items-center justify-between">
            <label className="flex items-center gap-2 text-xs text-zinc-700">
              <input type="checkbox" checked={form.notifyWhatsApp} onChange={(e) => setForm({ ...form, notifyWhatsApp: e.target.checked })} className="accent-lime-500" />
              Broadcast via WhatsApp
            </label>
            <button type="submit" className="rounded-xl bg-zinc-900 px-4 py-2 text-xs font-semibold text-white">Publish</button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {notices.map((n) => (
          <div key={n.id} className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-lime-600" />
                <h3 className="text-sm font-bold text-zinc-900">{n.title}</h3>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[10px] font-semibold text-zinc-600">{n.targetAudience}</span>
                <span className="rounded-full bg-lime-100 px-2.5 py-0.5 text-[10px] font-bold text-lime-800">{n.category}</span>
              </div>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-zinc-600">{n.content}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function EventsView({ role }: { role: string }) {
  const [events, setEvents] = useState<any[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", category: "ANNUAL_FUNCTION", eventDate: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10), venue: "Main Auditorium" });
  const canManage = role === "SUPER_ADMIN" || role === "SCHOOL_ADMIN";

  async function load() {
    const res = await fetch("/api/events");
    if (res.ok) setEvents((await res.json()).events || []);
  }
  useEffect(() => { load(); }, []);

  async function createEvent(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/events", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    if (res.ok) { setShowAdd(false); load(); }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-zinc-900">School Events & Holidays</h2>
          <p className="text-xs text-zinc-500">Annual functions, sports meets, and cultural programs.</p>
        </div>
        {canManage && (
          <button onClick={() => setShowAdd(!showAdd)} className="inline-flex items-center gap-1.5 rounded-xl bg-lime-400 px-3.5 py-2 text-xs font-semibold text-zinc-900">
            <Plus className="h-4 w-4" /> Create Event
          </button>
        )}
      </div>

      {showAdd && canManage && (
        <form onSubmit={createEvent} className="grid gap-3 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:grid-cols-4">
          <input required placeholder="Event Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <input type="date" required value={form.eventDate} onChange={(e) => setForm({ ...form, eventDate: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <input required placeholder="Venue" value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <button type="submit" className="rounded-xl bg-zinc-900 px-4 py-2 text-xs font-semibold text-white">Save & Notify</button>
          <textarea required rows={2} placeholder="Event description..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="sm:col-span-4 rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
        </form>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {events.map((ev) => (
          <div key={ev.id} className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime-100 text-lime-800">
                  <Calendar className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-zinc-900">{ev.title}</h3>
                  <p className="text-[11px] text-zinc-500">{new Date(ev.eventDate).toISOString().slice(0, 10)} • {ev.venue}</p>
                </div>
              </div>
              <span className="rounded-full bg-lime-100 px-2.5 py-0.5 text-[10px] font-bold text-lime-800">{ev.category}</span>
            </div>
            <p className="mt-3 text-xs text-zinc-600">{ev.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PTMView({ role }: { role: string }) {
  const [ptms, setPtms] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ title: "", classId: "", ptmDate: new Date(Date.now() + 10 * 86400000).toISOString().slice(0, 10), venue: "Respective Classrooms" });
  const canManage = role === "SUPER_ADMIN" || role === "SCHOOL_ADMIN" || role === "TEACHER";

  async function load() {
    const [pRes, cRes] = await Promise.all([fetch("/api/ptm"), fetch("/api/classes")]);
    if (pRes.ok) setPtms((await pRes.json()).ptms || []);
    if (cRes.ok) setClasses((await cRes.json()).classes || []);
  }
  useEffect(() => { load(); }, []);

  async function createPTM(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/ptm", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    if (res.ok) { setShowAdd(false); load(); }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-zinc-900">Parent-Teacher Meetings (PTM)</h2>
          <p className="text-xs text-zinc-500">Scheduled PTM slots with automated WhatsApp reminders.</p>
        </div>
        {canManage && (
          <button onClick={() => setShowAdd(!showAdd)} className="inline-flex items-center gap-1.5 rounded-xl bg-lime-400 px-3.5 py-2 text-xs font-semibold text-zinc-900">
            <Plus className="h-4 w-4" /> Schedule PTM
          </button>
        )}
      </div>

      {showAdd && canManage && (
        <form onSubmit={createPTM} className="grid gap-3 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:grid-cols-4">
          <input required placeholder="PTM Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <select value={form.classId} onChange={(e) => setForm({ ...form, classId: e.target.value })} className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs">
            <option value="">All Classes</option>
            {classes.map((c) => <option key={c.id} value={c.id}>{c.name}-{c.section}</option>)}
          </select>
          <input type="date" required value={form.ptmDate} onChange={(e) => setForm({ ...form, ptmDate: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <button type="submit" className="rounded-xl bg-zinc-900 px-4 py-2 text-xs font-semibold text-white">Schedule & Notify</button>
        </form>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {ptms.map((p) => (
          <div key={p.id} className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime-100 text-lime-800">
                <Handshake className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-zinc-900">{p.title}</h3>
                <p className="text-[11px] text-zinc-500">
                  {new Date(p.ptmDate).toISOString().slice(0, 10)} ({p.startTime} - {p.endTime}) • {p.venue}
                </p>
              </div>
            </div>
            {p.description && <p className="mt-3 text-xs text-zinc-600">{p.description}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}

export function WhatsAppAutomationView() {
  const [data, setData] = useState<any>(null);
  const [simPhone, setSimPhone] = useState("+919900177889");
  const [simQuestion, setSimQuestion] = useState("What are the school timings and next PTM?");
  const [outPhone, setOutPhone] = useState("+919900177889");
  const [outMsg, setOutMsg] = useState("");
  const [loading, setLoading] = useState(false);

  async function load() {
    const res = await fetch("/api/whatsapp");
    if (res.ok) setData(await res.json());
  }
  useEffect(() => { load(); }, []);

  async function simulateInbound(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await fetch("/api/whatsapp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "SIMULATE_INBOUND",
        senderPhone: simPhone,
        senderName: "Parent Simulator",
        messageBody: simQuestion,
      }),
    });
    setLoading(false);
    load();
  }

  async function sendOutbound(e: React.FormEvent) {
    e.preventDefault();
    if (!outMsg.trim()) return;
    setLoading(true);
    await fetch("/api/whatsapp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "SEND_MESSAGE",
        recipientPhone: outPhone,
        messageBody: outMsg,
        category: "ADMIN_BROADCAST",
      }),
    });
    setOutMsg("");
    setLoading(false);
    load();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-zinc-900">WhatsApp Business Cloud Automation</h2>
          <p className="text-xs text-zinc-500">Automated notification workflows, consent tracking, and AI chatbot auto-replies.</p>
        </div>
        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${data?.configured ? "bg-lime-100 text-lime-900" : "bg-amber-100 text-amber-900"}`}>
          <ShieldCheck className="h-3.5 w-3.5" />
          {data?.configured ? "Live Cloud API Connected" : "Demo Mode (Simulated Delivery)"}
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={simulateInbound} className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-zinc-900">Simulate Inbound Parent WhatsApp Query</h3>
          <p className="text-xs text-zinc-500">Tests the webhook + DB-grounded AI Chatbot auto-reply pipeline.</p>
          <input value={simPhone} onChange={(e) => setSimPhone(e.target.value)} placeholder="Parent WhatsApp Number" className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <input value={simQuestion} onChange={(e) => setSimQuestion(e.target.value)} placeholder="Parent question..." className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <button disabled={loading} type="submit" className="inline-flex items-center gap-1.5 rounded-xl bg-lime-400 px-4 py-2 text-xs font-semibold text-zinc-900 hover:bg-lime-500">
            <Send className="h-3.5 w-3.5" /> Simulate Inbound & Auto-Reply
          </button>
        </form>

        <form onSubmit={sendOutbound} className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-zinc-900">Send Direct WhatsApp Notification</h3>
          <p className="text-xs text-zinc-500">Respects parent opt-in consent ({data?.stats?.consentedCount ?? 0}/{data?.stats?.parentsCount ?? 0} opted in).</p>
          <input value={outPhone} onChange={(e) => setOutPhone(e.target.value)} placeholder="Recipient Phone" className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <input value={outMsg} onChange={(e) => setOutMsg(e.target.value)} placeholder="Message text..." className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <button disabled={loading} type="submit" className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-800">
            <MessageSquare className="h-3.5 w-3.5" /> Send Message
          </button>
        </form>
      </div>

      <div className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-sm">
        <div className="border-b border-zinc-100 px-5 py-3.5 text-sm font-semibold text-zinc-900">
          Recent WhatsApp Message Logs
        </div>
        <div className="divide-y divide-zinc-100 max-h-96 overflow-y-auto">
          {(data?.messages || []).map((m: any) => (
            <div key={m.id} className="flex flex-col gap-1 px-5 py-3.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-zinc-900">
                  {m.direction === "INBOUND" ? "⬅️ Inbound" : "➡️ Outbound"} • {m.recipientName || m.recipientPhone} ({m.recipientPhone})
                </span>
                <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-[10px] font-semibold text-zinc-600">
                  {m.category} • {m.status}
                </span>
              </div>
              <p className="text-zinc-600 whitespace-pre-line">{m.messageBody}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
