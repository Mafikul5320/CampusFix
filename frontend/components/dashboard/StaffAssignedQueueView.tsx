"use client";

import { useState } from "react";
import Image from "next/image";
import {
  AlertTriangle,
  ArrowUpDown,
  ClipboardList,
  Clock,
  Filter,
  Flame,
  Loader2,
  MapPin,
  MessageSquare,
  Phone,
  Play,
  Star,
  User as UserIcon,
  Wrench,
} from "lucide-react";
import { useTicketsQuery, useUpdateStatusMutation } from "@/hooks/useTickets";
import {
  CATEGORY_LABEL,
  formatTicketLocation,
  PRIORITY_BADGE,
  STATUS_BADGE,
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
} from "@/lib/validations/ticket.schema";
import { IAuthUser } from "@/types/auth";
import {
  ITicket,
  TicketCategory,
  TicketPriority,
  TicketStatus,
} from "@/types/ticket";

interface StaffAssignedQueueViewProps {
  user: IAuthUser;
  debouncedSearch: string;
  onSelectTicket: (ticketId: string) => void;
  onOpenInWorkbench: (ticketId: string) => void;
}

type QueueScope = "assigned" | "reported";

type QueueStatusFilter =
  | "ALL"
  | "ASSIGNED"
  | "IN_PROGRESS"
  | "RESOLVED"
  | "CLOSED";

type SortMode = "URGENT_FIRST" | "NEWEST_FIRST" | "OLDEST_FIRST";

const QUEUE_TABS: { key: QueueStatusFilter; label: string; dot: string }[] = [
  { key: "ALL", label: "All Assigned", dot: "bg-[#1E3A8A]" },
  { key: "ASSIGNED", label: "Pending Start", dot: "bg-blue-600" },
  { key: "IN_PROGRESS", label: "In Progress", dot: "bg-amber-500" },
  { key: "RESOLVED", label: "Awaiting Verification", dot: "bg-teal-500" },
  { key: "CLOSED", label: "Closed", dot: "bg-emerald-500" },
];

const PRIORITY_RANK: Record<TicketPriority, number> = {
  CRITICAL: 4,
  HIGH: 3,
  MEDIUM: 2,
  LOW: 1,
};

const STATUS_ACTION_RANK: Record<TicketStatus, number> = {
  REOPENED: 5,
  IN_PROGRESS: 4,
  ASSIGNED: 3,
  OPEN: 2,
  RESOLVED: 1,
  CLOSED: 0,
};

function formatShortDate(iso: string): string {
  return new Date(iso).toLocaleDateString([], {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function sortTickets(list: ITicket[], sortBy: SortMode): ITicket[] {
  const copy = [...list];
  if (sortBy === "NEWEST_FIRST") {
    return copy.sort(
      (a, b) =>
        new Date(b.assignedAt || b.createdAt).getTime() -
        new Date(a.assignedAt || a.createdAt).getTime()
    );
  }
  if (sortBy === "OLDEST_FIRST") {
    return copy.sort(
      (a, b) =>
        new Date(a.assignedAt || a.createdAt).getTime() -
        new Date(b.assignedAt || b.createdAt).getTime()
    );
  }
  return copy.sort((a, b) => {
    const pDiff = PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority];
    if (pDiff !== 0) return pDiff;
    const sDiff = STATUS_ACTION_RANK[b.status] - STATUS_ACTION_RANK[a.status];
    if (sDiff !== 0) return sDiff;
    return (
      new Date(a.assignedAt || a.createdAt).getTime() -
      new Date(b.assignedAt || b.createdAt).getTime()
    );
  });
}

export default function StaffAssignedQueueView({
  user,
  debouncedSearch,
  onSelectTicket,
  onOpenInWorkbench,
}: StaffAssignedQueueViewProps) {
  const [queueScope, setQueueScope] = useState<QueueScope>("assigned");
  const [statusFilter, setStatusFilter] = useState<QueueStatusFilter>("ALL");
  const [categoryFilter, setCategoryFilter] = useState<TicketCategory | "">("");
  const [priorityFilter, setPriorityFilter] = useState<TicketPriority | "">("");
  const [sortBy, setSortBy] = useState<SortMode>("URGENT_FIRST");
  const [startingTicketId, setStartingTicketId] = useState<string | null>(null);

  const { data, isLoading, isError, error } = useTicketsQuery({
    search: debouncedSearch,
    scope: queueScope,
    limit: 100,
  });
  const updateStatusMutation = useUpdateStatusMutation();

  const allTickets = data?.tickets ?? [];

  const urgentActiveCount = allTickets.filter(
    (t) =>
      (t.status === "ASSIGNED" || t.status === "IN_PROGRESS") &&
      (t.priority === "CRITICAL" || t.priority === "HIGH")
  ).length;

  const filteredTickets = sortTickets(
    allTickets.filter((t) => {
      if (statusFilter !== "ALL" && t.status !== statusFilter) return false;
      if (categoryFilter && t.category !== categoryFilter) return false;
      if (priorityFilter && t.priority !== priorityFilter) return false;
      return true;
    }),
    sortBy
  );

  const countForTab = (key: QueueStatusFilter): number => {
    if (key === "ALL") return allTickets.length;
    return allTickets.filter((t) => t.status === key).length;
  };

  const handleQuickStart = (ticketId: string) => {
    setStartingTicketId(ticketId);
    updateStatusMutation.mutate(
      {
        id: ticketId,
        payload: { status: "IN_PROGRESS" },
      },
      {
        onSettled: () => setStartingTicketId(null),
      }
    );
  };

  const hasFilters = Boolean(
    statusFilter !== "ALL" || categoryFilter || priorityFilter || debouncedSearch
  );

  return (
    <section className="space-y-6 animate-view">
      {/* Queue Triage Header & Multi-Filter Controls */}
      <div className="dash-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-extrabold text-slate-900">
                {queueScope === "assigned"
                  ? "Your Assigned Queue"
                  : "My Reported Issues"}
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-blue-50 text-[#1E3A8A] border border-blue-100">
                {user.department || "Maintenance"}
              </span>
              {queueScope === "assigned" && urgentActiveCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter("ALL");
                    setPriorityFilter("CRITICAL");
                    setSortBy("URGENT_FIRST");
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-rose-50 text-rose-600 border border-rose-200 hover:bg-rose-100 transition cursor-pointer"
                >
                  <Flame size={11} />
                  {urgentActiveCount} Urgent Active
                </button>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              {queueScope === "assigned"
                ? "Triage assigned campus jobs by urgency, start pending tickets directly, or hand off to your Workbench"
                : "Track and verify campus issues that you reported directly"}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200/80">
              <button
                type="button"
                onClick={() => setQueueScope("assigned")}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-extrabold transition cursor-pointer ${
                  queueScope === "assigned"
                    ? "bg-white text-[#1E3A8A] shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Assigned to Me
              </button>
              <button
                type="button"
                onClick={() => setQueueScope("reported")}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-extrabold transition cursor-pointer ${
                  queueScope === "reported"
                    ? "bg-white text-[#1E3A8A] shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                My Reported Issues
              </button>
            </div>
            <span className="text-xs font-extrabold text-slate-500 tabular-nums">
              Showing {filteredTickets.length} of {allTickets.length}
            </span>
          </div>
        </div>

        {/* Status Filter Chips */}
        <div className="flex flex-wrap gap-2">
          {QUEUE_TABS.map((tab) => {
            const active = statusFilter === tab.key;
            const count = countForTab(tab.key);
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-extrabold border transition cursor-pointer ${active
                  ? "btn-primary text-white border-transparent shadow-sm"
                  : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-blue-50 hover:text-[#1E3A8A]"
                  }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${active ? "bg-white" : tab.dot
                    }`}
                />
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] tabular-nums ${active
                    ? "bg-white/20 text-white"
                    : "bg-white text-slate-500 border border-slate-200"
                    }`}
                >
                  {isLoading ? "–" : count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Category, Priority & Sort Row */}
        <div className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-slate-100">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mr-1">
            <Filter size={12} />
            Triage
          </span>

          <select
            value={categoryFilter}
            onChange={(e) =>
              setCategoryFilter(e.target.value as TicketCategory | "")
            }
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 outline-none focus:border-[#1E3A8A]"
          >
            <option value="">All Categories</option>
            {TICKET_CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>

          <select
            value={priorityFilter}
            onChange={(e) =>
              setPriorityFilter(e.target.value as TicketPriority | "")
            }
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 outline-none focus:border-[#1E3A8A]"
          >
            <option value="">All Priorities</option>
            {TICKET_PRIORITIES.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>

          <div className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
            <ArrowUpDown size={12} className="text-[#1E3A8A] shrink-0" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortMode)}
              className="bg-transparent text-xs font-bold text-slate-700 outline-none cursor-pointer"
            >
              <option value="URGENT_FIRST">Sort: Most Urgent First</option>
              <option value="NEWEST_FIRST">Sort: Newest Assigned</option>
              <option value="OLDEST_FIRST">Sort: Oldest Assigned</option>
            </select>
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setStatusFilter("ALL");
                setCategoryFilter("");
                setPriorityFilter("");
              }}
              className="text-xs font-extrabold text-[#1E3A8A] hover:underline ml-auto cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </div>
      </div>

      {/* Queue List */}
      <div className="dash-card overflow-hidden">
        {isLoading ? (
          <div className="p-6 space-y-3 animate-pulse">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-24 rounded-2xl bg-slate-100" />
            ))}
          </div>
        ) : isError ? (
          <div className="p-10 text-center text-sm font-semibold text-rose-600">
            {error?.message || "Failed to load your assigned queue."}
          </div>
        ) : filteredTickets.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#1E3A8A] border border-blue-100 flex items-center justify-center mx-auto">
              <ClipboardList size={22} />
            </div>
            <p className="text-sm font-extrabold text-slate-900">
              {allTickets.length === 0
                ? queueScope === "assigned"
                  ? "Your assigned queue is empty"
                  : "No reported issues yet"
                : "No tickets match the current queue filters"}
            </p>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {allTickets.length === 0
                ? queueScope === "assigned"
                  ? "When an administrator dispatches a campus maintenance ticket to you, it will appear here."
                  : "Issues you report via Profile or AI Quick Report will appear here so you can track and verify fixes."
                : "Try switching status tabs or clearing category and priority filters."}
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setStatusFilter("ALL");
                  setCategoryFilter("");
                  setPriorityFilter("");
                }}
                className="px-4 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#1E3A8A] text-xs font-extrabold transition cursor-pointer"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredTickets.map((t) => {
              const isStarting =
                updateStatusMutation.isPending && startingTicketId === t.id;

              return (
                <div
                  key={t.id}
                  className="p-5 sm:px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-50/80 transition"
                >
                  <div className="flex items-start gap-4 min-w-0 flex-1">
                    {/* Photo Preview or Category Icon Tile */}
                    {t.attachmentUrls?.[0] ? (
                      <div className="relative w-14 h-14 rounded-2xl overflow-hidden border border-slate-200 shrink-0 bg-slate-100">
                        <Image
                          src={t.attachmentUrls[0]}
                          alt={t.title}
                          fill
                          unoptimized
                          className="object-cover"
                        />
                        {t.attachmentUrls.length > 1 && (
                          <span className="absolute bottom-0.5 right-0.5 px-1 rounded bg-[#1E3A8A]/90 text-white text-[9px] font-extrabold">
                            +{t.attachmentUrls.length - 1}
                          </span>
                        )}
                      </div>
                    ) : (
                      <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-100 text-[#1E3A8A] flex items-center justify-center shrink-0">
                        <Wrench size={20} />
                      </div>
                    )}

                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-extrabold text-[#1E3A8A]">
                          #{t.ticketCode}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-extrabold border ${PRIORITY_BADGE[t.priority].cls}`}
                        >
                          {PRIORITY_BADGE[t.priority].label}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${STATUS_BADGE[t.status].cls}`}
                        >
                          {STATUS_BADGE[t.status].label}
                        </span>
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-600">
                          {CATEGORY_LABEL[t.category]}
                        </span>
                        {queueScope === "assigned" &&
                          typeof t.creditHours === "number" && (
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-[#FDF8EC] text-[#8A6518] border border-[#EBD8A7]">
                              +{t.creditHours}h Credit
                            </span>
                          )}
                        {t.rating && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-50 text-amber-700 border border-amber-200">
                            <Star size={10} className="fill-amber-500 text-amber-500" />
                            {t.rating}/5
                          </span>
                        )}
                      </div>

                      <h3 className="text-sm sm:text-base font-extrabold text-slate-900 truncate">
                        {t.title}
                      </h3>

                      <p className="text-xs text-slate-500 line-clamp-1">
                        {t.description}
                      </p>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <MapPin size={12} className="text-[#1E3A8A]" />
                          {formatTicketLocation(
                            t.building,
                            t.floor,
                            t.roomNumber
                          )}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <UserIcon size={12} className="text-slate-400" />
                          {t.reporter.name}
                          {t.reporter.department
                            ? ` (${t.reporter.department})`
                            : ""}
                        </span>
                        {t.reporter.phone && (
                          <span className="inline-flex items-center gap-1 text-slate-600 font-semibold">
                            <Phone size={11} className="text-emerald-600" />
                            {t.reporter.phone}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1">
                          <Clock size={12} className="text-slate-400" />
                          {t.assignedAt
                            ? `Assigned ${formatShortDate(t.assignedAt)}`
                            : formatShortDate(t.createdAt)}
                        </span>
                      </div>

                      {t.rejectionReason && (
                        <div className="mt-1.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200 text-[11px] font-semibold text-rose-700">
                          <AlertTriangle size={12} className="shrink-0" />
                          <span>
                            Reporter note: {t.rejectionReason}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Direct Queue Action Buttons */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {queueScope === "assigned" && t.status === "ASSIGNED" && (
                      <button
                        type="button"
                        disabled={updateStatusMutation.isPending}
                        onClick={() => handleQuickStart(t.id)}
                        className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 transition cursor-pointer disabled:opacity-60"
                      >
                        {isStarting ? (
                          <Loader2 size={13} className="animate-spin" />
                        ) : (
                          <Play size={12} />
                        )}
                        Quick Start
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onSelectTicket(t.id)}
                      className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-[#1E3A8A] text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <MessageSquare size={13} />
                      {queueScope === "reported" && t.status === "RESOLVED"
                        ? "Verify Fix"
                        : "Chat"}
                    </button>

                    {queueScope === "assigned" && (
                      <button
                        type="button"
                        onClick={() => onOpenInWorkbench(t.id)}
                        className="btn-primary px-3.5 py-2 rounded-xl text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <Wrench size={12} />
                        Open Workbench
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
