"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Search,
  ListChecks,
  Hourglass,
  Wrench,
  ClipboardCheck,
  CircleCheck,
  RotateCcw,
  Wifi,
  Zap,
  Droplets,
  Armchair,
  Snowflake,
  Sparkles,
  Monitor,
  Lock,
  ShieldCheck,
  UserCheck,
  Ticket,
  ArrowRight,
  Timer,
  TriangleAlert,
  UserPlus,
  MapPin,
  Circle,
  RefreshCw,
} from "lucide-react";
import { usePublicTicketsQuery } from "@/hooks/useTickets";
import {
  IPublicTicket,
  IPublicTicketUser,
  TicketCategory,
  TicketPriority,
  TicketStatus,
} from "@/types/ticket";
import { SlaState } from "@/types/home";
import ScrollReveal from "@/components/home/ScrollReveal";
import AnimatedCounter from "@/components/ui/motion/AnimatedCounter";

type FilterKey = "all" | "pending" | "progress" | "resolved" | "fixed" | "notfixed";

const GRADIENTS = [
  "#1E3A8A",
  "#2563EB",
  "#0F766E",
  "#8A6518",
  "#334155",
  "#BE123C",
];

function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
}

function grad(name: string): string {
  const sum = name.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  return GRADIENTS[sum % GRADIENTS.length];
}

function formatReporterSubline(user: IPublicTicketUser): string {
  const roleLabel =
    user.designation ||
    (user.role === "ADMIN" ? "Admin" : user.role === "STAFF" ? "Staff" : "Student");
  return [roleLabel, user.department].filter(Boolean).join(" · ");
}

function formatLocation(building: string, floor: string, roomNumber: string): string {
  const floorLabel = floor.toLowerCase().includes("floor") ? floor : `Floor ${floor}`;
  return [building, floorLabel, roomNumber].filter(Boolean).join(" · ");
}

const PRIO_META: Record<TicketPriority, { label: string; color: string }> = {
  LOW: { label: "Low", color: "#94a3b8" },
  MEDIUM: { label: "Medium", color: "#f59e0b" },
  HIGH: { label: "High", color: "#f97316" },
  CRITICAL: { label: "Critical", color: "#f43f5e" },
};

const CATEGORY_META: Record<TicketCategory, { label: string; icon: React.ReactNode }> = {
  ELECTRICAL: { label: "Electrical", icon: <Zap size={12} className="text-slate-400" /> },
  IT_SUPPORT: { label: "Wi-Fi / IT Support", icon: <Wifi size={12} className="text-slate-400" /> },
  PLUMBING: { label: "Plumbing", icon: <Droplets size={12} className="text-slate-400" /> },
  CLEANING: { label: "Cleaning", icon: <Sparkles size={12} className="text-slate-400" /> },
  FURNITURE: { label: "Furniture", icon: <Armchair size={12} className="text-slate-400" /> },
  MULTIMEDIA: { label: "Projector / Media", icon: <Monitor size={12} className="text-slate-400" /> },
  HVAC: { label: "AC / HVAC", icon: <Snowflake size={12} className="text-slate-400" /> },
  OTHER: { label: "General", icon: <Wrench size={12} className="text-slate-400" /> },
};

const STATUS_META: Record<
  TicketStatus,
  { label: string; group: Exclude<FilterKey, "all">; cls: string; rowColor: string; sub?: string; icon: React.ReactNode }
> = {
  OPEN: {
    label: "Open",
    group: "pending",
    cls: "bg-sky-50 text-sky-700 border border-sky-200",
    rowColor: "#0ea5e9",
    icon: <Circle size={10} />,
  },
  ASSIGNED: {
    label: "Assigned",
    group: "pending",
    cls: "bg-blue-50 text-[#1E3A8A] border border-blue-200/80",
    rowColor: "#1E3A8A",
    icon: <UserCheck size={11} />,
  },
  IN_PROGRESS: {
    label: "In Progress",
    group: "progress",
    cls: "bg-amber-50 text-amber-700 border border-amber-200",
    rowColor: "#f59e0b",
    icon: <Wrench size={11} />,
  },
  RESOLVED: {
    label: "Awaiting Verification",
    group: "resolved",
    cls: "bg-teal-50 text-teal-700 border border-teal-200",
    rowColor: "#14b8a6",
    sub: "Ready for sign-off",
    icon: <ClipboardCheck size={11} />,
  },
  CLOSED: {
    label: "Closed",
    group: "fixed",
    cls: "bg-emerald-50 text-emerald-700 border border-emerald-200",
    rowColor: "#10b981",
    sub: "Verified by reporter",
    icon: <CircleCheck size={11} />,
  },
  REOPENED: {
    label: "Reopened",
    group: "notfixed",
    cls: "bg-rose-50 text-rose-700 border border-rose-200",
    rowColor: "#f43f5e",
    sub: "Reporter said not fixed",
    icon: <RotateCcw size={11} />,
  },
};

const SLA_HOURS_BY_PRIORITY: Record<TicketPriority, number> = {
  CRITICAL: 2,
  HIGH: 8,
  MEDIUM: 24,
  LOW: 48,
};

function subscribeMinuteTick(callback: () => void): () => void {
  const id = setInterval(callback, 60_000);
  return () => clearInterval(id);
}

function getClientMinuteBucket(): number {
  return Math.floor(Date.now() / 60_000) * 60_000;
}

function formatDuration(ms: number): string {
  const totalMinutes = Math.max(1, Math.floor(ms / 60_000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes}m`;
  if (minutes === 0) return `${hours}h`;
  return `${hours}h ${minutes}m`;
}

function formatRelativeTime(isoDate: string, nowMs: number): string {
  if (!nowMs) return "Recently";
  const diffMs = Math.max(0, nowMs - new Date(isoDate).getTime());
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  return `${days}d ago`;
}

function computeSla(ticket: IPublicTicket, nowMs: number): { label: string; pct: number; state: SlaState } {
  const createdMs = new Date(ticket.createdAt).getTime();

  if (ticket.status === "RESOLVED" || ticket.status === "CLOSED") {
    const endIso = ticket.resolvedAt || ticket.closedAt || ticket.updatedAt;
    const durationMs = Math.max(60_000, new Date(endIso).getTime() - createdMs);
    return {
      label: `Resolved in ${formatDuration(durationMs)}`,
      pct: 100,
      state: "done",
    };
  }

  const targetHours = SLA_HOURS_BY_PRIORITY[ticket.priority];
  if (!nowMs) {
    return { label: `${targetHours}h target`, pct: 10, state: "ok" };
  }

  const targetMs = targetHours * 3_600_000;
  const elapsedMs = Math.max(0, nowMs - createdMs);
  const remainingMs = targetMs - elapsedMs;

  if (remainingMs <= 0) {
    return {
      label: `Over target (${formatDuration(Math.abs(remainingMs))})`,
      pct: 100,
      state: "breach",
    };
  }

  const pct = Math.min(98, Math.max(4, Math.round((elapsedMs / targetMs) * 100)));
  return {
    label: `${formatDuration(remainingMs)} left`,
    pct,
    state: pct >= 75 ? "warn" : "ok",
  };
}

function SlaIcon({ state }: { state: SlaState }) {
  if (state === "done") return <CircleCheck size={12} />;
  if (state === "breach") return <TriangleAlert size={12} />;
  return <Timer size={12} />;
}

interface FilterGroup {
  label: string;
  c: string;
  bg: string;
  icon: React.ReactNode;
}

const GROUPS: Record<FilterKey, FilterGroup> = {
  all: { label: "All reports", c: "#4f46e5", bg: "#eef2ff", icon: <ListChecks size={14} /> },
  pending: { label: "Open & Assigned", c: "#0ea5e9", bg: "#f0f9ff", icon: <Hourglass size={14} /> },
  progress: { label: "In Progress", c: "#f59e0b", bg: "#fffbeb", icon: <Wrench size={14} /> },
  resolved: { label: "Awaiting Verify", c: "#14b8a6", bg: "#f0fdfa", icon: <ClipboardCheck size={14} /> },
  fixed: { label: "Closed", c: "#10b981", bg: "#ecfdf5", icon: <CircleCheck size={14} /> },
  notfixed: { label: "Reopened", c: "#f43f5e", bg: "#fff1f2", icon: <RotateCcw size={14} /> },
};

function countOf(key: FilterKey, tickets: IPublicTicket[]): number {
  if (key === "all") return tickets.length;
  return tickets.filter((t) => STATUS_META[t.status].group === key).length;
}

export default function RecentReportsPreview() {
  const [active, setActive] = useState<FilterKey>("all");
  const [query, setQuery] = useState("");
  const prefersReduced = useReducedMotion();
  const nowMs = useSyncExternalStore(subscribeMinuteTick, getClientMinuteBucket, () => 0);

  const { data, isLoading, isError, error, refetch } = usePublicTicketsQuery(10);
  const tickets = data?.tickets ?? [];

  const visible = tickets.filter((t) => {
    const statusInfo = STATUS_META[t.status];
    if (active !== "all" && statusInfo.group !== active) return false;
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return [
      t.ticketCode,
      t.title,
      t.reporter.name,
      t.reporter.department ?? "",
      t.building,
      t.floor,
      t.roomNumber,
      t.assignedStaff?.name ?? "",
      t.assignedStaff?.department ?? "",
      statusInfo.label,
      CATEGORY_META[t.category].label,
      PRIO_META[t.priority].label,
    ]
      .join(" ")
      .toLowerCase()
      .includes(q);
  });

  return (
    <section id="reports" className="relative overflow-hidden py-24 md:py-32">
      <div className="px-4 md:px-8 max-w-7xl mx-auto">
        {/* Heading */}
        <ScrollReveal className="text-center max-w-3xl mx-auto mb-14">
          <p className="inline-flex items-center gap-2 text-xs font-bold tracking-[.25em] uppercase text-[#1E3A8A] mb-5">
            <span className="w-6 h-px bg-[#C8A24E]" /> Recent reports{" "}
            <span className="w-6 h-px bg-[#C8A24E]" />
          </p>
          <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.1]">
            Recent Campus <span className="text-[#1E3A8A]">Reports</span>
          </h2>
          <p className="text-slate-500 mt-5 leading-relaxed">
            Follow live reported issues across campus buildings, assigned maintenance staff, and priority response targets.
          </p>
        </ScrollReveal>

        {/* Browser window */}
        <ScrollReveal>
          <div className="rp-window">
            {/* Chrome bar */}
            <div className="rp-chrome">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-rose-400" />
                <span className="w-3 h-3 rounded-full bg-amber-400" />
                <span className="w-3 h-3 rounded-full bg-emerald-400" />
              </div>
              <div className="hidden sm:flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-semibold text-slate-400">
                <Lock size={10} className="text-emerald-500" /> CampusFix &middot; Live Ticket Feed
              </div>
              <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#FDF8EC] border border-[#EBD8A7] text-xs font-bold text-[#8A6518]">
                <ShieldCheck size={13} /> Live &middot; Public feed
              </span>
            </div>

            <div className="p-4 sm:p-6 md:p-8">
              {/* Filter tiles */}
              <div
                className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6"
                role="group"
                aria-label="Filter reports by status"
              >
                {(Object.keys(GROUPS) as FilterKey[]).map((key) => {
                  const g = GROUPS[key];
                  const isActive = key === active;
                  return (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setActive(key)}
                      className={`rp-tile text-left ${isActive ? "is-active" : ""}`}
                      style={{ "--tile-c": g.c, "--tile-bg": g.bg } as React.CSSProperties}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="rp-active-tile"
                          transition={
                            prefersReduced
                              ? { duration: 0 }
                              : { type: "spring", stiffness: 380, damping: 32 }
                          }
                          className="absolute inset-0 rounded-[1.1rem] ring-2 ring-[#1E3A8A]/25 pointer-events-none"
                        />
                      )}
                      <span
                        className="col-start-1 row-start-1 w-8 h-8 rounded-lg flex items-center justify-center text-xs"
                        style={{ background: isActive ? g.c : g.bg, color: isActive ? "#fff" : g.c }}
                      >
                        {g.icon}
                      </span>
                      <span className="col-start-2 row-start-1 justify-self-end text-2xl font-extrabold text-slate-900 leading-none">
                        {isLoading ? "–" : <AnimatedCounter value={countOf(key, tickets)} />}
                      </span>
                      <span className="col-span-2 row-start-2 text-xs font-bold text-slate-500 rp-tile-lbl">
                        {g.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Search + count */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
                <label className="rp-search">
                  <Search size={15} className="shrink-0" />
                  <input
                    type="search"
                    placeholder="Search ticket, student, room or staff"
                    autoComplete="off"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="flex-1 min-w-0 bg-transparent outline-none text-slate-900 font-medium placeholder:text-slate-400 placeholder:font-medium"
                  />
                </label>
                <p className="text-sm font-semibold text-slate-400 shrink-0">
                  {isLoading
                    ? "Loading recent reports..."
                    : `Showing ${visible.length} of ${tickets.length} recent reports${data && data.meta.total > tickets.length
                      ? ` (${data.meta.total} total)`
                      : ""
                    }`}
                </p>
              </div>

              {/* Column headers (desktop) */}
              <div className="hidden lg:grid lg:grid-cols-[2.1fr_3.2fr_.9fr_1.5fr_1.6fr_1.4fr] gap-4 px-5 mb-2 text-[.66rem] font-extrabold uppercase tracking-[.12em] text-slate-400">
                <span>Reported by</span>
                <span>Issue</span>
                <span>Priority</span>
                <span>Assigned to</span>
                <span>Target</span>
                <span>Status</span>
              </div>

              {/* Loading / Error / Empty / Rows */}
              {isLoading ? (
                <ul className="flex flex-col gap-2.5" aria-label="Loading tickets">
                  {[0, 1, 2, 3].map((idx) => (
                    <li
                      key={idx}
                      className="rounded-[1.1rem] border border-slate-200 bg-white p-5 animate-pulse flex flex-col lg:grid lg:grid-cols-[2.1fr_3.2fr_.9fr_1.5fr_1.6fr_1.4fr] gap-4 items-center"
                    >
                      <div className="flex items-center gap-3 w-full">
                        <div className="w-10 h-10 rounded-full bg-slate-200 shrink-0" />
                        <div className="space-y-2 flex-1">
                          <div className="h-3.5 w-28 bg-slate-200 rounded" />
                          <div className="h-2.5 w-20 bg-slate-100 rounded" />
                        </div>
                      </div>
                      <div className="space-y-2 w-full">
                        <div className="h-3.5 w-48 bg-slate-200 rounded" />
                        <div className="h-2.5 w-36 bg-slate-100 rounded" />
                      </div>
                      <div className="h-3.5 w-14 bg-slate-200 rounded w-full lg:w-14" />
                      <div className="h-3.5 w-24 bg-slate-200 rounded w-full lg:w-24" />
                      <div className="h-3.5 w-28 bg-slate-200 rounded w-full lg:w-28" />
                      <div className="h-6 w-20 bg-slate-200 rounded-full" />
                    </li>
                  ))}
                </ul>
              ) : isError ? (
                <div className="flex flex-col items-center text-center py-12 px-4">
                  <span className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center mb-4">
                    <TriangleAlert size={22} />
                  </span>
                  <p className="font-bold text-slate-800">Unable to load campus reports</p>
                  <p className="text-sm text-slate-400 mt-1 max-w-md">
                    {error?.message || "Please verify the backend server is running and try again."}
                  </p>
                  <button
                    type="button"
                    onClick={() => refetch()}
                    className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-blue-50 hover:bg-blue-100 text-[#1E3A8A] text-xs font-bold transition cursor-pointer"
                  >
                    <RefreshCw size={13} />
                    Try again
                  </button>
                </div>
              ) : visible.length === 0 ? (
                <div className="flex flex-col items-center text-center py-12">
                  <span className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center text-xl mb-4">
                    <Ticket size={22} />
                  </span>
                  <p className="font-bold text-slate-700">
                    {tickets.length === 0
                      ? "No campus reports submitted yet"
                      : "No reports match this filter"}
                  </p>
                  <p className="text-sm text-slate-400 mt-1">
                    {tickets.length === 0
                      ? "Report the first campus issue to get started."
                      : "Try another status or clear the search."}
                  </p>
                </div>
              ) : (
                <ul className="flex flex-col gap-2.5">
                  <AnimatePresence mode="popLayout">
                    {visible.map((t, i) => {
                      const statusInfo = STATUS_META[t.status];
                      const catInfo = CATEGORY_META[t.category];
                      const prioInfo = PRIO_META[t.priority];
                      const sla = computeSla(t, nowMs);
                      const location = formatLocation(t.building, t.floor, t.roomNumber);

                      return (
                        <motion.li
                          key={t.id}
                          layout={!prefersReduced}
                          initial={prefersReduced ? undefined : { opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
                          transition={{
                            duration: 0.28,
                            delay: prefersReduced ? 0 : Math.min(i * 0.03, 0.2),
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="rp-row grid grid-cols-1 lg:grid-cols-[2.1fr_3.2fr_.9fr_1.5fr_1.6fr_1.4fr] gap-3 lg:gap-4 items-center"
                          style={
                            {
                              "--row-c": statusInfo.rowColor,
                            } as React.CSSProperties
                          }
                        >
                        {/* Reporter */}
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className="shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-xs font-extrabold text-white"
                            style={{
                              background: grad(t.reporter.name),
                              boxShadow: "0 8px 18px -8px rgba(15,23,42,.45), 0 0 0 3px #fff",
                            }}
                          >
                            {initials(t.reporter.name)}
                          </span>
                          <span className="min-w-0">
                            <b className="block text-sm font-bold text-slate-900 truncate">
                              {t.reporter.name}
                            </b>
                            <span className="block text-xs text-slate-400 truncate">
                              {formatReporterSubline(t.reporter)}
                            </span>
                          </span>
                        </div>

                        {/* Issue */}
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-900 leading-tight mb-1">
                            {t.title}
                          </p>
                          <p className="flex items-center gap-1.5 text-xs text-slate-500 flex-wrap">
                            <Link
                              href={`/track?code=${encodeURIComponent(t.ticketCode)}`}
                              className="font-extrabold text-[#1E3A8A] hover:underline"
                            >
                              #{t.ticketCode}
                            </Link>
                            <span className="w-1 h-1 rounded-full bg-slate-300" />
                            {catInfo.icon}
                            {catInfo.label}
                          </p>
                          <p className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5">
                            <MapPin size={11} className="text-slate-400 shrink-0" />
                            {location}
                          </p>
                        </div>

                        {/* Priority */}
                        <div>
                          <span className="lg:hidden block text-[.62rem] font-extrabold uppercase tracking-[.1em] text-slate-400 mb-1">
                            Priority
                          </span>
                          <span className="inline-flex items-center gap-2 text-sm font-bold text-slate-700">
                            <span
                              className="w-2 h-2 rounded-full"
                              style={{
                                background: prioInfo.color,
                                boxShadow: "0 0 0 3px rgba(148,163,184,.18)",
                              }}
                            />
                            {prioInfo.label}
                          </span>
                        </div>

                        {/* Staff */}
                        <div>
                          <span className="lg:hidden block text-[.62rem] font-extrabold uppercase tracking-[.1em] text-slate-400 mb-1">
                            Assigned to
                          </span>
                          <div className="flex items-center gap-2.5 min-w-0">
                            {t.assignedStaff ? (
                              <>
                                <span
                                  className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-[.68rem] font-extrabold text-white"
                                  style={{
                                    background: grad(
                                      t.assignedStaff.name + (t.assignedStaff.department ?? "")
                                    ),
                                  }}
                                >
                                  {initials(t.assignedStaff.name)}
                                </span>
                                <span className="min-w-0">
                                  <b className="block text-sm font-bold text-slate-900 truncate">
                                    {t.assignedStaff.name}
                                  </b>
                                  <span className="block text-xs text-slate-400 truncate">
                                    {t.assignedStaff.department || "Maintenance"}
                                  </span>
                                </span>
                              </>
                            ) : (
                              <>
                                <span className="shrink-0 w-8 h-8 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center border border-slate-200">
                                  <UserPlus size={12} />
                                </span>
                                <span className="min-w-0">
                                  <b className="block text-sm font-bold text-slate-400 truncate">
                                    Unassigned
                                  </b>
                                  <span className="block text-xs text-slate-400 truncate">
                                    Awaiting assignment
                                  </span>
                                </span>
                              </>
                            )}
                          </div>
                        </div>

                        {/* Target */}
                        <div>
                          <span className="lg:hidden block text-[.62rem] font-extrabold uppercase tracking-[.1em] text-slate-400 mb-1">
                            Target
                          </span>
                          <p
                            className={`flex items-center gap-1.5 text-xs font-bold ${sla.state === "warn"
                              ? "text-amber-600"
                              : sla.state === "breach"
                                ? "text-rose-600"
                                : sla.state === "done"
                                  ? "text-emerald-700"
                                  : "text-slate-600"
                              }`}
                          >
                            <SlaIcon state={sla.state} />
                            {sla.label}
                          </p>
                          <span className="rp-sla-bar">
                            <span
                              className={`block h-full rounded-full ${
                                sla.state === "done"
                                  ? "bg-emerald-600"
                                  : sla.state === "warn"
                                    ? "bg-amber-500"
                                    : sla.state === "breach"
                                      ? "bg-rose-600"
                                      : "bg-[#1E3A8A]"
                              }`}
                              style={{ width: `${sla.pct}%` }}
                            />
                          </span>
                        </div>

                        {/* Status */}
                        <div className="flex flex-col items-start gap-1">
                          <span
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold ${statusInfo.cls}`}
                          >
                            {statusInfo.icon}
                            {statusInfo.label}
                          </span>
                          <span className="text-[.7rem] font-medium text-slate-400">
                            {statusInfo.sub ? `${statusInfo.sub} · ` : ""}
                            {formatRelativeTime(t.createdAt, nowMs)}
                          </span>
                        </div>
                        </motion.li>
                      );
                    })}
                  </AnimatePresence>
                </ul>
              )}

              {/* Footer */}
              <div className="mt-6 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                <p className="text-xs text-slate-400 text-center sm:text-left">
                  Live reports from the CampusFix database. Sign in to submit a problem, chat with staff, or manage tickets.
                </p>
                <Link
                  href="/dashboard/tickets"
                  className="btn-primary px-6 py-3 text-sm text-white font-bold rounded-full inline-flex items-center gap-2 shrink-0"
                >
                  View all tickets <ArrowRight size={13} />
                </Link>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
