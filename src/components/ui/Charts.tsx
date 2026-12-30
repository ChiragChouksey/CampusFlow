"use client";

import { motion } from "framer-motion";
import { useState } from "react";

export function BarChartCard({
  title,
  subtitle,
  data,
  valueSuffix = "",
}: {
  title: string;
  subtitle?: string;
  data: { label: string; value: number }[];
  valueSuffix?: string;
}) {
  const [hovered, setHovered] = useState<number | null>(null);
  const max = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-zinc-900">{title}</h3>
          {subtitle && <p className="text-xs text-zinc-500">{subtitle}</p>}
        </div>
      </div>
      {data.length === 0 ? (
        <div className="flex h-44 items-center justify-center text-xs text-zinc-400">
          No data available yet
        </div>
      ) : (
        <div className="flex h-44 items-end gap-3 pt-6">
          {data.map((item, idx) => {
            const pct = Math.max((item.value / max) * 100, 6);
            return (
              <div
                key={item.label}
                onMouseEnter={() => setHovered(idx)}
                onMouseLeave={() => setHovered(null)}
                className="group relative flex flex-1 flex-col items-center justify-end gap-2 h-full"
              >
                {hovered === idx && (
                  <div className="absolute -top-2 z-10 rounded-lg bg-zinc-900 px-2 py-1 text-[11px] font-medium text-white shadow-md whitespace-nowrap">
                    {item.value.toLocaleString()}
                    {valueSuffix}
                  </div>
                )}
                <div className="flex w-full flex-1 items-end justify-center">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${pct}%` }}
                    transition={{ duration: 0.5, delay: idx * 0.05 }}
                    className={`w-full max-w-[40px] rounded-t-lg transition-colors ${
                      hovered === idx ? "bg-lime-500" : "bg-lime-400/85"
                    }`}
                  />
                </div>
                <span className="truncate max-w-full text-[11px] font-medium text-zinc-500">
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function FeeDonutCard({
  collected,
  pending,
  overdue,
}: {
  collected: number;
  pending: number;
  overdue: number;
}) {
  const total = Math.max(collected + pending + overdue, 1);
  const collectedPct = Math.round((collected / total) * 100);
  const pendingPct = Math.round((pending / total) * 100);
  const overduePct = Math.max(0, 100 - collectedPct - pendingPct);

  const r = 52;
  const circ = 2 * Math.PI * r;
  const collectedDash = (collectedPct / 100) * circ;
  const pendingDash = (pendingPct / 100) * circ;
  const overdueDash = (overduePct / 100) * circ;

  return (
    <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-sm">
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-zinc-900">Fee Collection</h3>
        <p className="text-xs text-zinc-500">Collected vs pending & overdue</p>
      </div>
      <div className="flex flex-col sm:flex-row items-center gap-6">
        <div className="relative flex h-36 w-36 shrink-0 items-center justify-center">
          <svg className="h-36 w-36 -rotate-90" viewBox="0 0 128 128">
            <circle cx="64" cy="64" r={r} fill="none" stroke="#F4F4F5" strokeWidth="14" />
            <circle
              cx="64"
              cy="64"
              r={r}
              fill="none"
              stroke="#84CC16"
              strokeWidth="14"
              strokeDasharray={`${collectedDash} ${circ}`}
              strokeLinecap="round"
            />
            <circle
              cx="64"
              cy="64"
              r={r}
              fill="none"
              stroke="#F59E0B"
              strokeWidth="14"
              strokeDasharray={`${pendingDash} ${circ}`}
              strokeDashoffset={-collectedDash}
            />
            <circle
              cx="64"
              cy="64"
              r={r}
              fill="none"
              stroke="#EF4444"
              strokeWidth="14"
              strokeDasharray={`${overdueDash} ${circ}`}
              strokeDashoffset={-(collectedDash + pendingDash)}
            />
          </svg>
          <div className="absolute text-center">
            <div className="text-xl font-bold text-zinc-900">{collectedPct}%</div>
            <div className="text-[10px] font-medium uppercase tracking-wider text-zinc-500">
              Collected
            </div>
          </div>
        </div>
        <div className="flex-1 space-y-2.5 w-full">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-2 text-zinc-600">
              <span className="h-2.5 w-2.5 rounded-full bg-lime-500" /> Collected
            </span>
            <span className="font-semibold text-zinc-900">₹{collected.toLocaleString()}</span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-2 text-zinc-600">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Pending
            </span>
            <span className="font-semibold text-zinc-900">₹{pending.toLocaleString()}</span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-2 text-zinc-600">
              <span className="h-2.5 w-2.5 rounded-full bg-red-500" /> Overdue
            </span>
            <span className="font-semibold text-zinc-900">₹{overdue.toLocaleString()}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AttendanceTrendCard({
  data,
}: {
  data: { date: string; present: number; absent: number; late: number }[];
}) {
  return (
    <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-zinc-900">Attendance Statistics</h3>
          <p className="text-xs text-zinc-500">Daily present vs absent breakdown</p>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-zinc-500">
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-lime-500" /> Present
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-zinc-300" /> Absent
          </span>
        </div>
      </div>
      <div className="space-y-2.5">
        {data.slice(-6).map((row) => {
          const total = Math.max(row.present + row.absent, 1);
          const pct = Math.round((row.present / total) * 100);
          return (
            <div key={row.date} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-zinc-600">{row.date}</span>
                <span className="font-semibold text-zinc-900">
                  {pct}% ({row.present}/{total})
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-100">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.5 }}
                  className="h-full rounded-full bg-lime-500"
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
