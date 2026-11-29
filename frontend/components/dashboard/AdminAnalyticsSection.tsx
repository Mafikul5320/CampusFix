"use client";

import { CheckCircle2, Layers, ShieldCheck, Timer } from "lucide-react";
import { CATEGORY_LABEL, PRIORITY_BADGE } from "@/lib/validations/ticket.schema";
import { IAdminAnalytics } from "@/types/admin";
import { TicketPriority } from "@/types/ticket";

const DONUT_COLORS = [
  "#6366f1",
  "#0ea5e9",
  "#10b981",
  "#f59e0b",
  "#8b5cf6",
  "#f43f5e",
  "#14b8a6",
  "#94a3b8",
];

interface AdminAnalyticsSectionProps {
  analytics: IAdminAnalytics | undefined;
  isLoading: boolean;
}

export default function AdminAnalyticsSection({
  analytics,
  isLoading,
}: AdminAnalyticsSectionProps) {
  if (isLoading || !analytics) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-28 rounded-3xl bg-white border border-slate-200" />
          ))}
        </div>
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="h-72 rounded-3xl bg-white border border-slate-200" />
          <div className="h-72 rounded-3xl bg-white border border-slate-200" />
        </div>
      </div>
    );
  }

  const { totalTickets, statusCounts, categoryCounts, priorityCounts } = analytics;
  const activeCount =
    statusCounts.OPEN +
    statusCounts.ASSIGNED +
    statusCounts.IN_PROGRESS +
    statusCounts.REOPENED;
  const resolvedClosedCount = statusCounts.RESOLVED + statusCounts.CLOSED;
  const resolutionRate =
    totalTickets > 0 ? Math.round((resolvedClosedCount / totalTickets) * 100) : 0;

  // Build conic-gradient stops dynamically from real category counts
  const sortedCategories = [...categoryCounts].sort((a, b) => b.count - a.count);
  const donutGradient = (() => {
    if (totalTickets === 0 || sortedCategories.length === 0) {
      return "conic-gradient(#e2e8f0 0% 100%)";
    }
    let acc = 0;
    const stops = sortedCategories.map((item, idx) => {
      const pct = (item.count / totalTickets) * 100;
      const start = acc;
      acc += pct;
      const color = DONUT_COLORS[idx % DONUT_COLORS.length];
      return `${color} ${start.toFixed(1)}% ${acc.toFixed(1)}%`;
    });
    return `conic-gradient(${stops.join(", ")})`;
  })();

  const statusBars = [
    {
      label: "Open / Reopened",
      count: statusCounts.OPEN + statusCounts.REOPENED,
      grad: "from-rose-500 to-rose-400",
    },
    {
      label: "Assigned / Active",
      count: statusCounts.ASSIGNED + statusCounts.IN_PROGRESS,
      grad: "from-indigo-600 to-sky-400",
    },
    {
      label: "Resolved",
      count: statusCounts.RESOLVED,
      grad: "from-teal-500 to-emerald-400",
    },
    {
      label: "Closed",
      count: statusCounts.CLOSED,
      grad: "from-slate-600 to-slate-400",
    },
  ];
  const maxBar = Math.max(1, ...statusBars.map((b) => b.count));

  const priorityMap: Record<TicketPriority, number> = {
    LOW: 0,
    MEDIUM: 0,
    HIGH: 0,
    CRITICAL: 0,
  };
  priorityCounts.forEach((p) => {
    priorityMap[p.priority] = p.count;
  });

  return (
    <div className="space-y-6">
      {/* 4 System KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="dash-card p-5 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase">
              Total Tickets
            </span>
            <p className="text-3xl font-extrabold text-slate-900 mt-0.5 tabular-nums">
              {totalTickets}
            </p>
            <span className="text-[11px] font-extrabold text-indigo-600">
              All Campus Reports
            </span>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Layers size={20} />
          </div>
        </div>

        <div className="dash-card p-5 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase">
              Open / In Progress
            </span>
            <p className="text-3xl font-extrabold text-slate-900 mt-0.5 tabular-nums">
              {activeCount}
            </p>
            <span className="text-[11px] font-extrabold text-amber-600">
              {priorityMap.CRITICAL} Critical Active
            </span>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Timer size={20} />
          </div>
        </div>

        <div className="dash-card p-5 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase">
              Resolved / Closed
            </span>
            <p className="text-3xl font-extrabold text-slate-900 mt-0.5 tabular-nums">
              {resolvedClosedCount}
            </p>
            <span className="text-[11px] font-extrabold text-teal-600">
              {statusCounts.RESOLVED} Awaiting Verify
            </span>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center">
            <CheckCircle2 size={20} />
          </div>
        </div>

        <div className="dash-card p-5 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase">
              Resolution Rate
            </span>
            <p className="text-3xl font-extrabold text-emerald-600 mt-0.5 tabular-nums">
              {resolutionRate}%
            </p>
            <span className="text-[11px] font-extrabold text-emerald-700">
              {statusCounts.CLOSED} Verified Closed
            </span>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <ShieldCheck size={20} />
          </div>
        </div>
      </div>

      {/* Analytics Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Donut Chart: Tickets by Category */}
        <div className="lg:col-span-6 dash-card p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                Tickets by Category
              </h3>
              <p className="text-xs text-slate-400">
                Distribution across campus maintenance categories
              </p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600">
              Live Data
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-around gap-6">
            <div
              className="relative w-44 h-44 rounded-full flex items-center justify-center shadow-inner shrink-0"
              style={{ background: donutGradient }}
            >
              <div className="w-28 h-28 rounded-full bg-white flex flex-col items-center justify-center shadow-sm">
                <span className="text-2xl font-extrabold text-slate-900 tabular-nums">
                  {totalTickets}
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Total
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-1 gap-2.5 text-xs w-full max-w-[230px]">
              {sortedCategories.length === 0 ? (
                <p className="text-slate-400">No category data yet.</p>
              ) : (
                sortedCategories.map((item, idx) => {
                  const pct =
                    totalTickets > 0
                      ? Math.round((item.count / totalTickets) * 100)
                      : 0;
                  const color = DONUT_COLORS[idx % DONUT_COLORS.length];
                  return (
                    <div
                      key={item.category}
                      className="flex items-center justify-between gap-2"
                    >
                      <span className="flex items-center gap-2 font-semibold text-slate-600 truncate">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: color }}
                        />
                        {CATEGORY_LABEL[item.category]}
                      </span>
                      <b className="text-slate-900 tabular-nums">
                        {pct}% ({item.count})
                      </b>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Status Bar Chart & Priority Breakdown */}
        <div className="lg:col-span-6 dash-card p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                Tickets by Status &amp; Priority
              </h3>
              <p className="text-xs text-slate-400">
                Real-time operational breakdown across all tickets
              </p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-600">
              Live Analytics
            </span>
          </div>

          <div className="grid grid-cols-4 gap-4 items-end h-40 pt-4 px-2 border-b border-slate-100">
            {statusBars.map((bar) => {
              const heightPct = Math.max(10, Math.round((bar.count / maxBar) * 100));
              return (
                <div
                  key={bar.label}
                  className="flex flex-col items-center gap-1.5 h-full justify-end"
                >
                  <span className="text-xs font-extrabold text-slate-700 tabular-nums">
                    {bar.count}
                  </span>
                  <div
                    className={`w-full max-w-[44px] rounded-t-xl bg-gradient-to-t ${bar.grad} transition-all duration-500`}
                    style={{ height: `${heightPct}%` }}
                  />
                  <span className="text-[10px] font-bold text-slate-500 pb-2 text-center leading-tight">
                    {bar.label}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="pt-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
            {(["LOW", "MEDIUM", "HIGH", "CRITICAL"] as TicketPriority[]).map(
              (prio) => (
                <div
                  key={prio}
                  className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between"
                >
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-extrabold border ${PRIORITY_BADGE[prio].cls}`}
                  >
                    {PRIORITY_BADGE[prio].label}
                  </span>
                  <b className="text-slate-800 tabular-nums">{priorityMap[prio]}</b>
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
