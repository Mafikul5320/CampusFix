"use client";

import { useState } from "react";
import Image from "next/image";
import {
  ChevronRight,
  Clock,
  Filter,
  MapPin,
  MessageSquare,
  Plus,
  Ticket,
  UserCheck,
  Wrench,
} from "lucide-react";
import { useTicketsQuery } from "@/hooks/useTickets";
import {
  CATEGORY_LABEL,
  formatTicketLocation,
  PRIORITY_BADGE,
  STATUS_BADGE,
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
} from "@/lib/validations/ticket.schema";
import { TicketCategory, TicketPriority, TicketStatus } from "@/types/ticket";

interface MyTicketsViewProps {
  debouncedSearch: string;
  onSelectTicket: (ticketId: string) => void;
  onOpenReportModal: () => void;
}

type FilterStatus = "ALL" | TicketStatus;

const FILTER_TABS: { key: FilterStatus; label: string; dot: string }[] = [
  { key: "ALL",         label: "All",         dot: "bg-[#1E3A8A]" },
  { key: "OPEN",        label: "Open",        dot: "bg-sky-500" },
  { key: "ASSIGNED",    label: "Assigned",    dot: "bg-blue-600" },
  { key: "IN_PROGRESS", label: "In Progress", dot: "bg-amber-500" },
  { key: "RESOLVED", label: "Awaiting Verification", dot: "bg-teal-500" },
  { key: "CLOSED", label: "Closed", dot: "bg-emerald-500" },
  { key: "REOPENED", label: "Reopened", dot: "bg-rose-500" },
];

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString([], {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function MyTicketsView({
  debouncedSearch,
  onSelectTicket,
  onOpenReportModal,
}: MyTicketsViewProps) {
  const [statusFilter, setStatusFilter] = useState<FilterStatus>("ALL");
  const [categoryFilter, setCategoryFilter] = useState<TicketCategory | "">("");
  const [priorityFilter, setPriorityFilter] = useState<TicketPriority | "">("");

  const { data, isLoading, isError, error } = useTicketsQuery({
    search: debouncedSearch,
    limit: 100,
  });

  const allTickets = data?.tickets ?? [];

  const filteredTickets = allTickets.filter((t) => {
    if (statusFilter !== "ALL" && t.status !== statusFilter) return false;
    if (categoryFilter && t.category !== categoryFilter) return false;
    if (priorityFilter && t.priority !== priorityFilter) return false;
    return true;
  });

  const countForStatus = (key: FilterStatus): number => {
    if (key === "ALL") return allTickets.length;
    return allTickets.filter((t) => t.status === key).length;
  };

  return (
    <section className="space-y-6 animate-view">
      {/* Status Filter Chips Bar */}
      <div className="dash-card p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              My Reported Tickets
            </h2>
            <p className="text-xs text-slate-400">
              Filter by status, category, or priority and open any ticket for live chat
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenReportModal}
            className="btn-primary px-4 py-2.5 rounded-xl text-white text-xs font-extrabold inline-flex items-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap"
          >
            <Plus size={14} />
            Report an Issue
          </button>
        </div>

        {/* Status Tabs */}
        <div className="flex flex-wrap gap-2">
          {FILTER_TABS.map((tab) => {
            const isActive = statusFilter === tab.key;
            const count = isLoading ? "–" : countForStatus(tab.key);
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-extrabold border transition cursor-pointer ${
                  isActive
                    ? "btn-primary text-white border-transparent"
                    : "bg-slate-50 hover:bg-blue-50/60 text-slate-600 border-slate-200"
                }`}
              >
                {!isActive && (
                  <span className={`w-2 h-2 rounded-full ${tab.dot}`} />
                )}
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] ${isActive
                    ? "bg-white/20 text-white"
                    : "bg-white text-slate-500 border border-slate-200"
                    }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Category & Priority Filters */}
        <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <span className="inline-flex items-center gap-1 font-bold text-slate-400">
              <Filter size={13} /> Filters:
            </span>

            <select
              value={categoryFilter}
              onChange={(e) =>
                setCategoryFilter(e.target.value as TicketCategory | "")
              }
              className="rounded-full bg-slate-100 border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 outline-none focus:border-[#1E3A8A]"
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
              className="rounded-full bg-slate-100 border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 outline-none focus:border-[#1E3A8A]"
            >
              <option value="">All Priorities</option>
              {TICKET_PRIORITIES.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>

            {(statusFilter !== "ALL" || categoryFilter || priorityFilter) && (
              <button
                type="button"
                onClick={() => {
                  setStatusFilter("ALL");
                  setCategoryFilter("");
                  setPriorityFilter("");
                }}
                className="text-xs font-bold text-[#1E3A8A] hover:underline px-2 cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>

          <p className="text-xs font-semibold text-slate-400">
            Showing {filteredTickets.length} of {allTickets.length} tickets
          </p>
        </div>
      </div>

      {/* Tickets List */}
      <div className="dash-card overflow-hidden">
        {isLoading ? (
          <div className="p-6 space-y-3 animate-pulse">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-24 rounded-2xl bg-slate-100" />
            ))}
          </div>
        ) : isError ? (
          <div className="p-10 text-center text-sm font-semibold text-rose-600">
            {error?.message || "Failed to load your tickets."}
          </div>
        ) : filteredTickets.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-100 text-[#1E3A8A] flex items-center justify-center mx-auto mb-3">
              <Ticket size={24} />
            </div>
            <h3 className="text-base font-extrabold text-slate-800">
              {allTickets.length === 0
                ? "No tickets reported yet"
                : "No tickets match these filters"}
            </h3>
            <p className="text-xs text-slate-400 mt-1 mb-5 max-w-sm mx-auto">
              {allTickets.length === 0
                ? "Spot a broken fan, projector, or Wi-Fi issue? Submit a report in under a minute."
                : "Try clearing one of your status, category, or search filters."}
            </p>
            {allTickets.length === 0 ? (
              <button
                type="button"
                onClick={onOpenReportModal}
                className="btn-primary px-5 py-2.5 rounded-xl text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Plus size={14} />
                Report an Issue
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setStatusFilter("ALL");
                  setCategoryFilter("");
                  setPriorityFilter("");
                }}
                className="px-5 py-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#1E3A8A] text-xs font-extrabold inline-flex items-center gap-1.5 transition cursor-pointer"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredTickets.map((t) => (
              <div
                key={t.id}
                onClick={() => onSelectTicket(t.id)}
                className="p-5 px-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/90 transition cursor-pointer"
              >
                <div className="flex items-start gap-4 min-w-0">
                  {/* Thumbnail or Category Badge */}
                  <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-100 overflow-hidden shrink-0 flex items-center justify-center text-[#1E3A8A] relative">
                    {t.attachmentUrls[0] ? (
                      <Image
                        src={t.attachmentUrls[0]}
                        alt={t.title}
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    ) : (
                      <Wrench size={20} />
                    )}
                  </div>

                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-extrabold text-[#1E3A8A]">
                        #{t.ticketCode}
                      </span>
                      <h4 className="text-sm sm:text-base font-extrabold text-slate-900 truncate">
                        {t.title}
                      </h4>
                    </div>

                    <p className="text-xs text-slate-500 line-clamp-1">
                      {t.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-2.5 text-[11px] pt-0.5">
                      <span className="inline-flex items-center gap-1 text-slate-500 font-medium">
                        <MapPin size={11} className="text-slate-400" />
                        {formatTicketLocation(t.building, t.floor, t.roomNumber)}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-bold">
                        {CATEGORY_LABEL[t.category]}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-md font-extrabold border ${PRIORITY_BADGE[t.priority].cls}`}
                      >
                        {PRIORITY_BADGE[t.priority].label}
                      </span>
                      {t.assignedStaff && (
                        <span className="inline-flex items-center gap-1 text-[#1E3A8A] font-bold">
                          <UserCheck size={11} />
                          {t.assignedStaff.name}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex md:flex-col items-center md:items-end justify-between gap-2 shrink-0">
                  <span
                    className={`px-3 py-1 rounded-full text-[11px] font-extrabold border ${STATUS_BADGE[t.status].cls}`}
                  >
                    {STATUS_BADGE[t.status].label}
                  </span>
                  <div className="flex items-center gap-3 text-[11px] text-slate-400 font-semibold">
                    <span className="inline-flex items-center gap-1">
                      <Clock size={11} />
                      {formatDate(t.createdAt)}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#1E3A8A] font-extrabold">
                      <MessageSquare size={11} />
                      Details
                      <ChevronRight size={12} />
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
