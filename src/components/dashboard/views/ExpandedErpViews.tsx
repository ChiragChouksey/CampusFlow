"use client";

import { useEffect, useState } from "react";
import { BookOpen, Bus, Clock, Package, Plus, ShieldCheck, Users } from "lucide-react";

export function TimetableLessonView({ role }: { role: string }) {
  const [data, setData] = useState<{ timetable: any[]; lessonPlans: any[] }>({ timetable: [], lessonPlans: [] });
  const [showSlot, setShowSlot] = useState(false);
  const [slotForm, setSlotForm] = useState({ className: "Grade 8-A", dayOfWeek: "Monday", periodTime: "11:00 - 11:45", subjectName: "", teacherName: "", room: "Room 301" });
  const canEdit = role === "SUPER_ADMIN" || role === "SCHOOL_ADMIN" || role === "TEACHER";

  async function load() {
    const res = await fetch("/api/erp/academics");
    if (res.ok) setData(await res.json());
  }
  useEffect(() => { load(); }, []);

  async function addSlot(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/erp/academics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "TIMETABLE", ...slotForm }),
    });
    if (res.ok) { setShowSlot(false); load(); }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-zinc-900">Timetable & Lesson Planning</h2>
          <p className="text-xs text-zinc-500">Weekly class schedule and structured teacher lesson plans.</p>
        </div>
        {canEdit && (
          <button onClick={() => setShowSlot(!showSlot)} className="inline-flex items-center gap-1.5 rounded-xl bg-lime-400 px-3.5 py-2 text-xs font-semibold text-zinc-900">
            <Plus className="h-4 w-4" /> Add Timetable Slot
          </button>
        )}
      </div>

      {showSlot && (
        <form onSubmit={addSlot} className="grid gap-3 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:grid-cols-3">
          <input required placeholder="Class (e.g. Grade 8-A)" value={slotForm.className} onChange={(e) => setSlotForm({ ...slotForm, className: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <input required placeholder="Day (Monday)" value={slotForm.dayOfWeek} onChange={(e) => setSlotForm({ ...slotForm, dayOfWeek: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <input required placeholder="Period Time" value={slotForm.periodTime} onChange={(e) => setSlotForm({ ...slotForm, periodTime: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <input required placeholder="Subject" value={slotForm.subjectName} onChange={(e) => setSlotForm({ ...slotForm, subjectName: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <input required placeholder="Teacher Name" value={slotForm.teacherName} onChange={(e) => setSlotForm({ ...slotForm, teacherName: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <button type="submit" className="rounded-xl bg-zinc-900 px-4 py-2 text-xs font-semibold text-white">Save Slot</button>
        </form>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-sm">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-zinc-900"><Clock className="h-4 w-4 text-lime-600" /> Class Timetable</h3>
          <div className="space-y-2.5">
            {data.timetable.map((s) => (
              <div key={s.id} className="flex items-center justify-between rounded-xl border border-zinc-100 bg-zinc-50/70 p-3 text-xs">
                <div>
                  <div className="font-semibold text-zinc-900">{s.dayOfWeek} • {s.periodTime}</div>
                  <div className="text-zinc-500">{s.className} • {s.teacherName}</div>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-lime-800">{s.subjectName}</div>
                  <div className="text-[11px] text-zinc-500">{s.room}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-sm">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-zinc-900"><BookOpen className="h-4 w-4 text-lime-600" /> Lesson Plans</h3>
          <div className="space-y-2.5">
            {data.lessonPlans.map((lp) => (
              <div key={lp.id} className="rounded-xl border border-zinc-100 bg-zinc-50/70 p-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-zinc-900">{lp.topic}</span>
                  <span className="rounded-full bg-lime-100 px-2 py-0.5 text-[10px] font-bold text-lime-800">{lp.status}</span>
                </div>
                <div className="mt-1 text-zinc-500">{lp.className} • {lp.subjectName} • {lp.teacherName}</div>
                <p className="mt-1 text-zinc-600">{lp.objectives}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function HrPayrollView({ role }: { role: string }) {
  const [data, setData] = useState<{ leaves: any[]; payrolls: any[] }>({ leaves: [], payrolls: [] });
  const [leaveForm, setLeaveForm] = useState({ leaveType: "CASUAL", fromDate: "", toDate: "", reason: "" });
  const canManage = role === "SUPER_ADMIN" || role === "SCHOOL_ADMIN";

  async function load() {
    const res = await fetch("/api/erp/hr");
    if (res.ok) setData(await res.json());
  }
  useEffect(() => { load(); }, []);

  async function submitLeave(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/erp/hr", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "LEAVE", ...leaveForm }),
    });
    if (res.ok) { setLeaveForm({ leaveType: "CASUAL", fromDate: "", toDate: "", reason: "" }); load(); }
  }

  async function updateLeaveStatus(leaveId: string, status: string) {
    await fetch("/api/erp/hr", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ leaveId, status }),
    });
    load();
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-zinc-900">HR, Leave Management & Payroll</h2>
        <p className="text-xs text-zinc-500">Manage staff leave requests, approvals, and monthly payroll records.</p>
      </div>

      <form onSubmit={submitLeave} className="grid gap-3 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:grid-cols-5">
        <select value={leaveForm.leaveType} onChange={(e) => setLeaveForm({ ...leaveForm, leaveType: e.target.value })} className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs">
          <option value="CASUAL">Casual Leave</option>
          <option value="MEDICAL">Medical Leave</option>
          <option value="EARNED">Earned Leave</option>
        </select>
        <input type="date" required value={leaveForm.fromDate} onChange={(e) => setLeaveForm({ ...leaveForm, fromDate: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
        <input type="date" required value={leaveForm.toDate} onChange={(e) => setLeaveForm({ ...leaveForm, toDate: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
        <input required placeholder="Reason" value={leaveForm.reason} onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
        <button type="submit" className="rounded-xl bg-lime-400 px-4 py-2 text-xs font-semibold text-zinc-900">Apply Leave</button>
      </form>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-sm">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-zinc-900"><Users className="h-4 w-4 text-lime-600" /> Staff Leave Requests</h3>
          <div className="space-y-2.5">
            {data.leaves.map((l) => (
              <div key={l.id} className="flex items-center justify-between rounded-xl border border-zinc-100 bg-zinc-50/70 p-3 text-xs">
                <div>
                  <div className="font-semibold text-zinc-900">{l.staffName} • {l.leaveType}</div>
                  <div className="text-zinc-500">{new Date(l.fromDate).toISOString().slice(0, 10)} to {new Date(l.toDate).toISOString().slice(0, 10)} — {l.reason}</div>
                </div>
                <div className="flex items-center gap-1.5">
                  {canManage && l.status === "PENDING" ? (
                    <>
                      <button onClick={() => updateLeaveStatus(l.id, "APPROVED")} className="rounded-lg bg-lime-400 px-2.5 py-1 text-[10px] font-bold text-zinc-900">Approve</button>
                      <button onClick={() => updateLeaveStatus(l.id, "REJECTED")} className="rounded-lg bg-red-100 px-2.5 py-1 text-[10px] font-bold text-red-700">Reject</button>
                    </>
                  ) : (
                    <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[10px] font-bold text-zinc-700">{l.status}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-sm">
          <h3 className="mb-3 text-sm font-bold text-zinc-900">Payroll Records</h3>
          <div className="space-y-2.5">
            {data.payrolls.map((p) => (
              <div key={p.id} className="flex items-center justify-between rounded-xl border border-zinc-100 bg-zinc-50/70 p-3 text-xs">
                <div>
                  <div className="font-semibold text-zinc-900">{p.staffName}</div>
                  <div className="text-zinc-500">{p.designation} • {p.month}</div>
                </div>
                <div className="text-right">
                  <div className="font-mono font-bold text-zinc-900">₹{p.netPay.toLocaleString()}</div>
                  <span className="rounded-full bg-lime-100 px-2 py-0.5 text-[10px] font-bold text-lime-800">{p.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function TransportView({ role }: { role: string }) {
  const [data, setData] = useState<{ vehicles: any[]; routes: any[]; allocations: any[] }>({ vehicles: [], routes: [], allocations: [] });
  const canManage = role === "SUPER_ADMIN" || role === "SCHOOL_ADMIN";
  const [busForm, setBusForm] = useState({ busNumber: "", plateNumber: "", driverName: "", driverPhone: "" });

  async function load() {
    const res = await fetch("/api/erp/transport");
    if (res.ok) setData(await res.json());
  }
  useEffect(() => { load(); }, []);

  async function addVehicle(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/erp/transport", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "VEHICLE", ...busForm }),
    });
    if (res.ok) { setBusForm({ busNumber: "", plateNumber: "", driverName: "", driverPhone: "" }); load(); }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-zinc-900">Transport Fleet & Routes</h2>
        <p className="text-xs text-zinc-500">Vehicles, drivers, route stops, and student transport allocations.</p>
      </div>

      {canManage && (
        <form onSubmit={addVehicle} className="grid gap-3 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:grid-cols-5">
          <input required placeholder="Bus No (BUS-05)" value={busForm.busNumber} onChange={(e) => setBusForm({ ...busForm, busNumber: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <input required placeholder="Plate Number" value={busForm.plateNumber} onChange={(e) => setBusForm({ ...busForm, plateNumber: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <input required placeholder="Driver Name" value={busForm.driverName} onChange={(e) => setBusForm({ ...busForm, driverName: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <input required placeholder="Driver Phone" value={busForm.driverPhone} onChange={(e) => setBusForm({ ...busForm, driverPhone: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
          <button type="submit" className="rounded-xl bg-lime-400 px-4 py-2 text-xs font-semibold text-zinc-900">Add Vehicle</button>
        </form>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-sm space-y-3">
          <h3 className="flex items-center gap-2 text-sm font-bold text-zinc-900"><Bus className="h-4 w-4 text-lime-600" /> Active Vehicles & Routes</h3>
          {data.routes.map((r) => (
            <div key={r.id} className="rounded-xl border border-zinc-100 bg-zinc-50/70 p-3.5 text-xs">
              <div className="flex justify-between font-semibold text-zinc-900">
                <span>{r.routeName}</span>
                <span className="text-lime-700">{r.vehicle?.busNumber || "Unassigned"} • ₹{r.monthlyFee}/mo</span>
              </div>
              <div className="mt-1 text-zinc-500">Stops: {r.stops}</div>
              {r.vehicle && <div className="mt-1 text-zinc-500">Driver: {r.vehicle.driverName} ({r.vehicle.driverPhone})</div>}
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-zinc-900">Student Allocations</h3>
          {data.allocations.map((a) => (
            <div key={a.id} className="flex items-center justify-between rounded-xl border border-zinc-100 bg-zinc-50/70 p-3 text-xs">
              <div>
                <div className="font-semibold text-zinc-900">{a.student?.name}</div>
                <div className="text-zinc-500">{a.route?.routeName} • Stop: {a.stopName}</div>
              </div>
              <span className="rounded-full bg-lime-100 px-2.5 py-0.5 font-bold text-lime-800">{a.route?.vehicle?.busNumber}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function SecurityView() {
  const [data, setData] = useState<{ visitors: any[]; gatepasses: any[] }>({ visitors: [], gatepasses: [] });
  const [vForm, setVForm] = useState({ visitorName: "", phone: "", purpose: "", whomToMeet: "" });

  async function load() {
    const res = await fetch("/api/erp/security");
    if (res.ok) setData(await res.json());
  }
  useEffect(() => { load(); }, []);

  async function logVisitor(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/erp/security", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "VISITOR", ...vForm }),
    });
    if (res.ok) { setVForm({ visitorName: "", phone: "", purpose: "", whomToMeet: "" }); load(); }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-zinc-900">Campus Security, Visitors & Gatepasses</h2>
        <p className="text-xs text-zinc-500">Digital visitor check-in badges and authorized student pickup gatepasses.</p>
      </div>

      <form onSubmit={logVisitor} className="grid gap-3 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:grid-cols-5">
        <input required placeholder="Visitor Name" value={vForm.visitorName} onChange={(e) => setVForm({ ...vForm, visitorName: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
        <input required placeholder="Phone" value={vForm.phone} onChange={(e) => setVForm({ ...vForm, phone: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
        <input required placeholder="Purpose" value={vForm.purpose} onChange={(e) => setVForm({ ...vForm, purpose: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
        <input required placeholder="Whom to Meet" value={vForm.whomToMeet} onChange={(e) => setVForm({ ...vForm, whomToMeet: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-xs" />
        <button type="submit" className="rounded-xl bg-lime-400 px-4 py-2 text-xs font-semibold text-zinc-900">Check-In Visitor</button>
      </form>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-sm space-y-2.5">
          <h3 className="flex items-center gap-2 text-sm font-bold text-zinc-900"><ShieldCheck className="h-4 w-4 text-lime-600" /> Visitor Logs</h3>
          {data.visitors.map((v) => (
            <div key={v.id} className="flex items-center justify-between rounded-xl border border-zinc-100 bg-zinc-50/70 p-3 text-xs">
              <div>
                <div className="font-semibold text-zinc-900">{v.visitorName} <span className="font-mono text-[10px] text-zinc-500">({v.badgeNumber})</span></div>
                <div className="text-zinc-500">{v.purpose} • Meeting: {v.whomToMeet}</div>
              </div>
              <span className="rounded-full bg-lime-100 px-2.5 py-0.5 text-[10px] font-bold text-lime-800">
                {v.checkOutAt ? "Checked Out" : "On Campus"}
              </span>
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-sm space-y-2.5">
          <h3 className="text-sm font-bold text-zinc-900">Student Gatepasses</h3>
          {data.gatepasses.map((g) => (
            <div key={g.id} className="rounded-xl border border-zinc-100 bg-zinc-50/70 p-3 text-xs">
              <div className="flex justify-between font-semibold text-zinc-900">
                <span>{g.student?.name}</span>
                <span className="text-lime-700">{g.status}</span>
              </div>
              <div className="mt-1 text-zinc-500">Pickup: {g.pickupPerson} ({g.relation}) • {g.reason}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function LibraryInventoryView() {
  const [data, setData] = useState<{ books: any[]; issues: any[]; inventory: any[]; vendors: any[] }>({ books: [], issues: [], inventory: [], vendors: [] });

  useEffect(() => {
    fetch("/api/erp/library").then((r) => (r.ok ? r.json() : null)).then((d) => d && setData(d));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-zinc-900">Library & Inventory Management</h2>
        <p className="text-xs text-zinc-500">Book catalog, student issues, campus stock levels, and vendor directory.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-sm space-y-2.5">
          <h3 className="flex items-center gap-2 text-sm font-bold text-zinc-900"><BookOpen className="h-4 w-4 text-lime-600" /> Library Catalog</h3>
          {data.books.map((b) => (
            <div key={b.id} className="flex items-center justify-between rounded-xl border border-zinc-100 bg-zinc-50/70 p-3 text-xs">
              <div>
                <div className="font-semibold text-zinc-900">{b.title}</div>
                <div className="text-zinc-500">{b.author} • ISBN {b.isbn}</div>
              </div>
              <span className="rounded-full bg-lime-100 px-2.5 py-0.5 font-bold text-lime-800">
                {b.availableCopies}/{b.totalCopies} Available
              </span>
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-sm space-y-2.5">
          <h3 className="flex items-center gap-2 text-sm font-bold text-zinc-900"><Package className="h-4 w-4 text-lime-600" /> Campus Inventory & Vendors</h3>
          {data.inventory.map((i) => (
            <div key={i.id} className="flex items-center justify-between rounded-xl border border-zinc-100 bg-zinc-50/70 p-3 text-xs">
              <div>
                <div className="font-semibold text-zinc-900">{i.name}</div>
                <div className="text-zinc-500">{i.category}</div>
              </div>
              <span className="font-mono font-bold text-zinc-900">{i.quantity} {i.unit}</span>
            </div>
          ))}
          {data.vendors.map((v) => (
            <div key={v.id} className="rounded-xl border border-zinc-100 bg-white p-3 text-xs text-zinc-600">
              Vendor: <strong className="text-zinc-900">{v.name}</strong> ({v.category}) • {v.phone}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
