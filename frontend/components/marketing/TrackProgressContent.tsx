"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  History,
  MapPin,
  MessageSquare,
  Search,
  Sparkles,
  Star,
  UserCheck,
  Wrench,
} from "lucide-react";
import ScrollReveal from "@/components/home/ScrollReveal";
import {
  usePublicTicketsQuery,
  usePublicTrackTicketQuery,
} from "@/hooks/useTickets";
import {
  CATEGORY_LABEL,
  formatTicketLocation,
  PRIORITY_BADGE,
  STATUS_BADGE,
} from "@/lib/validations/ticket.schema";
import { TicketStatus } from "@/types/ticket";

const PROGRESS_STAGES: { status: TicketStatus; label: string }[] = [
  { status: "OPEN", label: "Reported" },
  { status: "ASSIGNED", label: "Assigned" },
  { status: "IN_PROGRESS", label: "In Progress" },
  { status: "RESOLVED", label: "Awaiting Verification" },
  { status: "CLOSED", label: "Closed" },
];

function getStageIndex(status: TicketStatus): number {
  if (status === "OPEN" || status === "REOPENED") return 0;
  if (status === "ASSIGNED") return 1;
  if (status === "IN_PROGRESS") return 2;
  if (status === "RESOLVED") return 3;
  return 4;
}

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString([], {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function TrackProgressContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const codeFromUrl = searchParams.get("code") ?? "";

  const [inputCode, setInputCode] = useState(codeFromUrl);
  const publicListQuery = usePublicTicketsQuery(6);
  const recentTickets = publicListQuery.data?.tickets ?? [];

  const activeLookupCode = codeFromUrl || recentTickets[0]?.ticketCode || "";
  const trackQuery = usePublicTrackTicketQuery(activeLookupCode || null);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleaned = inputCode.trim().replace(/^#/, "").toUpperCase();
    if (!cleaned) return;
    router.push(`/track?code=${encodeURIComponent(cleaned)}`, { scroll: false });
  };

  const selectQuickCode = (code: string) => {
    setInputCode(code);
    router.push(`/track?code=${encodeURIComponent(code)}`, { scroll: false });
  };

  const ticket = trackQuery.data;
  const stageIdx = ticket ? getStageIndex(ticket.status) : 0;

  return (
    <div className="bg-slate-50 pb-20">
      {/* Overlapping Search & Live Tracker Card */}
      <section className="relative z-20 -mt-24 px-4 md:px-8 max-w-6xl mx-auto space-y-6">
        <ScrollReveal>
          <div className="bg-white/95 rounded-[2rem] border border-slate-200/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_20px_50px_-24px_rgba(30,58,138,0.2)] p-6 md:p-10 backdrop-blur-xl space-y-6">
            <form
              onSubmit={handleSubmit}
              className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center"
            >
              <div className="relative flex-1">
                <Search
                  size={17}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                />
                <input
                  type="text"
                  value={inputCode}
                  onChange={(e) => setInputCode(e.target.value)}
                  placeholder="Enter Ticket ID (e.g., NUB-1001 or #NUB-1005)"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 pl-11 pr-4 py-3.5 text-sm font-bold text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#1E3A8A] focus:ring-4 focus:ring-blue-900/10 outline-none transition"
                />
              </div>
              <button
                type="submit"
                className="btn-primary px-7 py-3.5 rounded-2xl text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer shrink-0 whitespace-nowrap"
              >
                <Search size={15} />
                <span>Track by Ticket ID</span>
              </button>
            </form>

            {/* Quick-pick Recent Public Ticket Codes */}
            {recentTickets.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mr-1">
                  Recent Live Codes:
                </span>
                {recentTickets.map((item) => {
                  const selected =
                    activeLookupCode.toUpperCase() ===
                    item.ticketCode.toUpperCase();
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectQuickCode(item.ticketCode)}
                      className={`px-3 py-1 rounded-full text-xs font-extrabold border transition cursor-pointer ${
                        selected
                          ? "btn-primary text-white border-transparent shadow-sm"
                          : "bg-slate-50 border-slate-200 text-slate-700 hover:border-blue-300 hover:text-[#1E3A8A]"
                      }`}
                    >
                      #{item.ticketCode}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </ScrollReveal>

        {/* Live Result Panel */}
        {trackQuery.isLoading ? (
          <div className="dash-card p-8 space-y-5 animate-pulse">
            <div className="h-8 w-64 rounded-xl bg-slate-100" />
            <div className="grid grid-cols-5 gap-3">
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} className="h-14 rounded-xl bg-slate-100" />
              ))}
            </div>
            <div className="h-32 rounded-2xl bg-slate-100" />
          </div>
        ) : trackQuery.isError ? (
          <div className="dash-card p-10 text-center space-y-3">
            <p className="text-base font-extrabold text-rose-600">
              {trackQuery.error?.message || "Ticket not found"}
            </p>
            <p className="text-xs text-slate-500">
              Double-check the #NUB ticket code or pick one of the recent live reports above.
            </p>
          </div>
        ) : ticket ? (
          <div className="space-y-6">
            {/* Main Progress Overview Card */}
            <div className="vis-card p-6 md:p-9 space-y-7">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-6">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-blue-50 text-[#1E3A8A] border border-blue-200/80">
                      #{ticket.ticketCode}
                    </span>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-extrabold border ${STATUS_BADGE[ticket.status].cls}`}
                    >
                      {STATUS_BADGE[ticket.status].label}
                    </span>
                    <span
                      className={`px-2.5 py-1 rounded-lg text-xs font-extrabold border ${PRIORITY_BADGE[ticket.priority].cls}`}
                    >
                      {PRIORITY_BADGE[ticket.priority].label} Priority
                    </span>
                    <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 text-slate-600">
                      {CATEGORY_LABEL[ticket.category]}
                    </span>
                  </div>

                  <h2 className="text-xl md:text-2xl font-extrabold text-slate-900">
                    {ticket.title}
                  </h2>

                  <p className="text-xs sm:text-sm text-slate-500 flex flex-wrap items-center gap-x-4 gap-y-1">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin size={14} className="text-[#1E3A8A]" />
                      {formatTicketLocation(
                        ticket.building,
                        ticket.floor,
                        ticket.roomNumber
                      )}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock size={14} className="text-slate-400" />
                      Reported {formatDateTime(ticket.createdAt)}
                    </span>
                    {ticket.rating && (
                      <span className="inline-flex items-center gap-1 text-amber-600 font-bold">
                        <Star size={13} className="fill-amber-500 text-amber-500" />
                        Rated {ticket.rating}/5
                      </span>
                    )}
                  </p>
                </div>

                <Link
                  href="/dashboard/chat"
                  className="btn-primary px-5 py-3 rounded-xl text-white text-xs font-extrabold inline-flex items-center justify-center gap-2 shrink-0"
                >
                  <MessageSquare size={14} />
                  <span>Chat with Assigned Staff</span>
                  <ArrowRight size={13} />
                </Link>
              </div>

              {/* 5-Stage Real-Time Stepper */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {PROGRESS_STAGES.map((stage, idx) => {
                  const completed = stageIdx > idx || ticket.status === "CLOSED";
                  const current = stageIdx === idx && ticket.status !== "CLOSED";
                  return (
                    <div
                      key={stage.status}
                      className={`p-3.5 rounded-2xl border text-center transition ${
                        current
                          ? "bg-[#EFF6FF] border-blue-300 shadow-xs"
                          : completed
                            ? "bg-emerald-50/70 border-emerald-200"
                            : "bg-slate-50 border-slate-200/80 opacity-65"
                      }`}
                    >
                      <div className="flex items-center justify-center mb-1.5">
                        {completed ? (
                          <CheckCircle2 size={18} className="text-emerald-600" />
                        ) : current ? (
                          <Wrench size={18} className="text-[#1E3A8A]" />
                        ) : (
                          <Clock size={18} className="text-slate-400" />
                        )}
                      </div>
                      <p className="text-xs font-extrabold text-slate-900">
                        {stage.label}
                      </p>
                      <p className="text-[10px] font-semibold text-slate-500 mt-0.5">
                        {current ? "Current Stage" : completed ? "Completed" : "Pending"}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Reporter & Assigned Staff Summary */}
              <div className="grid md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                    Reported By
                  </span>
                  <p className="text-sm font-extrabold text-slate-900">
                    {ticket.reporter.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {[ticket.reporter.designation || ticket.reporter.role, ticket.reporter.department]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                    Assigned Maintenance Specialist
                  </span>
                  {ticket.assignedStaff ? (
                    <>
                      <p className="text-sm font-extrabold text-slate-900 inline-flex items-center gap-1.5">
                        <UserCheck size={14} className="text-emerald-600" />
                        {ticket.assignedStaff.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {ticket.assignedStaff.department || "Campus Maintenance"}
                      </p>
                    </>
                  ) : (
                    <p className="text-xs font-semibold text-slate-500">
                      Awaiting administrator dispatch to maintenance staff
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Live Audit History Timeline */}
            <div className="dash-card p-6 md:p-8 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <h3 className="text-base font-extrabold text-slate-900 inline-flex items-center gap-2">
                  <History size={16} className="text-[#1E3A8A]" />
                  Live Status &amp; Audit Timeline
                </h3>
                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-600">
                  <Sparkles size={13} />
                  {ticket.history.length} Recorded Events
                </span>
              </div>

              <div className="space-y-3">
                {ticket.history.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${STATUS_BADGE[item.newStatus].cls}`}
                        >
                          {STATUS_BADGE[item.newStatus].label}
                        </span>
                        <span className="text-xs font-bold text-slate-700">
                          by {item.changedBy.name} ({item.changedBy.role})
                        </span>
                      </div>
                      {item.note && (
                        <p className="text-xs text-slate-600">{item.note}</p>
                      )}
                    </div>
                    <span className="text-[11px] font-semibold text-slate-400 shrink-0">
                      {formatDateTime(item.createdAt)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="dash-card p-10 text-center space-y-2">
            <p className="text-sm font-extrabold text-slate-800">
              Enter any #NUB ticket code above to view real-time status updates.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
