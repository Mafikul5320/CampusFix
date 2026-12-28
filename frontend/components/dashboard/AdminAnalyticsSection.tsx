"use client";

import { motion, useReducedMotion } from "framer-motion";
import { CheckCircle2, Layers, ShieldCheck, Timer } from "lucide-react";
import AnimatedCounter from "@/components/ui/motion/AnimatedCounter";
import KpiMineralCard from "@/components/ui/motion/KpiMineralCard";
import StaggerContainer from "@/components/ui/motion/StaggerContainer";
import StaggerItem from "@/components/ui/motion/StaggerItem";
import { CATEGORY_LABEL, PRIORITY_BADGE } from "@/lib/validations/ticket.schema";
import { IAdminAnalytics } from "@/types/admin";
import { TicketPriority } from "@/types/ticket";

const DONUT_COLORS = [
  "#1E3A8A",
  "#2563EB",
  "#C8A24E",
  "#059669",
  "#E11D48",
  "#475569",
  "#0D9488",
  "#94A3B8",
];

interface AdminAnalyticsSectionProps {
  analytics: IAdminAnalytics | undefined;
  isLoading: boolean;
}

export default function AdminAnalyticsSection({
  analytics,
  isLoading,
}: AdminAnalyticsSectionProps) {
  const prefersReduced = useReducedMotion();

  if (isLoading || !analytics) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-[118px] rounded-2xl bg-white border border-slate-200" />
          ))}
        </div>
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="h-72 rounded-2xl bg-white border border-slate-200" />
          <div className="h-72 rounded-2xl bg-white border border-slate-200" />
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
      fill: "bg-[#E11D48]",
    },
    {
      label: "Assigned / Active",
      count: statusCounts.ASSIGNED + statusCounts.IN_PROGRESS,
      fill: "bg-[#1E3A8A]",
    },
    {
      label: "Awaiting Verify",
      count: statusCounts.RESOLVED,
      fill: "bg-[#C8A24E]",
    },
    {
      label: "Closed",
      count: statusCounts.CLOSED,
      fill: "bg-[#059669]",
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
      <StaggerContainer className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <StaggerItem>
          <KpiMineralCard
            label="Total Tickets"
            value={<AnimatedCounter value={totalTickets} />}
            subtitle="All Campus Reports"
            icon={Layers}
            tone="sapphire"
            variant="spirograph"
          />
        </StaggerItem>

        <StaggerItem>
          <KpiMineralCard
            label="Open / In Progress"
            value={<AnimatedCounter value={activeCount} />}
            subtitle={`${priorityMap.CRITICAL} Critical Active`}
            icon={Timer}
            tone="gold"
            variant="ribbons"
          />
        </StaggerItem>

        <StaggerItem>
          <KpiMineralCard
            label="Verification & Closed"
            value={<AnimatedCounter value={resolvedClosedCount} />}
            subtitle={`${statusCounts.RESOLVED} Awaiting Verification`}
            icon={CheckCircle2}
            tone="indigo"
            variant="prism"
          />
        </StaggerItem>

        <StaggerItem>
          <KpiMineralCard
            label="Resolution Rate"
            value={<AnimatedCounter value={resolutionRate} suffix="%" />}
            subtitle={`${statusCounts.CLOSED} Verified Closed`}
            icon={ShieldCheck}
            tone="emerald"
            variant="rosette"
          />
        </StaggerItem>
      </StaggerContainer>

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
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
              Live Data
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-around gap-6">
            <motion.div
              initial={prefersReduced ? undefined : { scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-44 h-44 rounded-full flex items-center justify-center shadow-inner shrink-0"
              style={{ background: donutGradient }}
            >
              <div className="w-28 h-28 rounded-full bg-white flex flex-col items-center justify-center shadow-sm">
                <span className="text-2xl font-extrabold text-slate-900 tabular-nums">
                  <AnimatedCounter value={totalTickets} />
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Total
                </span>
              </div>
            </motion.div>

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
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#FDF8EC] text-[#8A6518] border border-[#EBD8A7]">
              Live Analytics
            </span>
          </div>

          <div className="grid grid-cols-4 gap-4 items-end h-40 pt-4 px-2 border-b border-slate-100">
            {statusBars.map((bar, idx) => {
              const heightPct = Math.max(10, Math.round((bar.count / maxBar) * 100));
              return (
                <div
                  key={bar.label}
                  className="flex flex-col items-center gap-1.5 h-full justify-end"
                >
                  <span className="text-xs font-extrabold text-slate-700 tabular-nums">
                    {bar.count}
                  </span>
                  <motion.div
                    initial={prefersReduced ? undefined : { height: "0%" }}
                    animate={{ height: `${heightPct}%` }}
                    transition={{
                      duration: 0.55,
                      delay: idx * 0.06,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className={`w-full max-w-[44px] rounded-t-xl ${bar.fill}`}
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
                  className="p-2.5 rounded-xl bg-[#F7F9FC] border border-slate-200/70 flex items-center justify-between"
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
