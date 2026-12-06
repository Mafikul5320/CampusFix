"use client";

import { useState } from "react";
import Image from "next/image";
import {
  AlertCircle,
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Plus,
  RotateCcw,
  Sparkles,
  Star,
  Ticket,
  Wrench,
} from "lucide-react";
import VolunteerApplyModal from "@/components/dashboard/VolunteerApplyModal";
import { useTicketsQuery, useVerifyTicketMutation } from "@/hooks/useTickets";
import { useMyVolunteerApplicationQuery } from "@/hooks/useVolunteer";
import {
  CATEGORY_LABEL,
  formatTicketLocation,
  PRIORITY_BADGE,
  STATUS_BADGE,
} from "@/lib/validations/ticket.schema";

interface UserDashboardViewProps {
  userDepartment?: string | null;
  debouncedSearch: string;
  onSelectTicket: (ticketId: string) => void;
  onOpenReportModal: () => void;
}

function formatShortDate(iso: string): string {
  return new Date(iso).toLocaleDateString([], { month: "short", day: "numeric" });
}

export default function UserDashboardView({
  userDepartment,
  debouncedSearch,
  onSelectTicket,
  onOpenReportModal,
}: UserDashboardViewProps) {
  const [rating, setRating] = useState<number>(5);
  const [noteInput, setNoteInput] = useState("");
  const [verifyError, setVerifyError] = useState("");
  const [isVolunteerModalOpen, setIsVolunteerModalOpen] = useState(false);

  const { data, isLoading, isError, error } = useTicketsQuery({
    search: debouncedSearch,
    limit: 50,
  });
  const myApplicationQuery = useMyVolunteerApplicationQuery();
  const verifyMutation = useVerifyTicketMutation();

  const myApplication = myApplicationQuery.data;

  const tickets = data?.tickets ?? [];

  const totalCount = tickets.length;
  const openCount = tickets.filter(
    (t) => t.status === "OPEN" || t.status === "REOPENED"
  ).length;
  const inProgressCount = tickets.filter(
    (t) => t.status === "ASSIGNED" || t.status === "IN_PROGRESS"
  ).length;
  const resolvedCount = tickets.filter(
    (t) => t.status === "RESOLVED" || t.status === "CLOSED"
  ).length;

  const pendingVerifyTicket = tickets.find((t) => t.status === "RESOLVED");

  const handleVerify = (approve: boolean) => {
    if (!pendingVerifyTicket) return;

    const trimmed = noteInput.trim();
    if (!approve && !trimmed) {
      setVerifyError("Please describe why the issue is not fixed before reopening.");
      return;
    }

    setVerifyError("");
    verifyMutation.mutate(
      {
        id: pendingVerifyTicket.id,
        payload: approve
          ? {
              action: "APPROVE",
              rating,
              feedback: trimmed || undefined,
            }
          : {
              action: "REJECT",
              rejectionReason: trimmed,
            },
      },
      {
        onSuccess: () => {
          setNoteInput("");
          setRating(5);
        },
      }
    );
  };

  return (
    <section className="space-y-8 animate-view">
      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <div className="dash-card p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <Ticket size={20} />
          </div>
          <div>
            <p className="text-3xl font-extrabold text-slate-900 tabular-nums">
              {isLoading ? "–" : totalCount}
            </p>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-0.5">
              Total Tickets
            </p>
          </div>
        </div>

        <div className="dash-card p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center shrink-0">
            <AlertCircle size={20} />
          </div>
          <div>
            <p className="text-3xl font-extrabold text-slate-900 tabular-nums">
              {isLoading ? "–" : openCount}
            </p>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-0.5">
              Open / Reopened
            </p>
          </div>
        </div>

        <div className="dash-card p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Wrench size={20} />
          </div>
          <div>
            <p className="text-3xl font-extrabold text-slate-900 tabular-nums">
              {isLoading ? "–" : inProgressCount}
            </p>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-0.5">
              In Progress
            </p>
          </div>
        </div>

        <div className="dash-card p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle2 size={20} />
          </div>
          <div>
            <p className="text-3xl font-extrabold text-slate-900 tabular-nums">
              {isLoading ? "–" : resolvedCount}
            </p>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-0.5">
              Resolved / Closed
            </p>
          </div>
        </div>
      </div>

      {/* Volunteer Recruitment & Certificate Banner */}
      <div className="rounded-3xl bg-ink text-white p-6 md:p-7 relative overflow-hidden shadow-lg flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="grid-pattern absolute inset-0 opacity-60 pointer-events-none" />
        <div className="pointer-events-none absolute -right-12 -top-12 w-56 h-56 rounded-full bg-indigo-500/30 blur-3xl" />

        <div className="relative z-10 flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl btn-primary flex items-center justify-center shrink-0 shadow-lg">
            <Award size={22} />
          </div>
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-cyan-300 mb-1">
              <Sparkles size={12} />
              <span>Campus Volunteer Program</span>
            </div>
            <h2 className="text-lg md:text-xl font-extrabold tracking-tight">
              Become a Campus Support Volunteer — Earn Verified Certificates
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl">
              Join CampusFix field support to resolve student issues, accumulate verified
              credit hours, and unlock LinkedIn-ready Bronze, Silver &amp; Gold credentials.
            </p>
            {myApplication?.status === "REJECTED" && myApplication.adminNote && (
              <p className="mt-2 text-xs text-rose-200 bg-rose-500/20 border border-rose-400/30 px-3 py-1.5 rounded-xl inline-block">
                <b>Admin Note:</b> {myApplication.adminNote}
              </p>
            )}
          </div>
        </div>

        <div className="relative z-10 shrink-0 flex flex-wrap items-center gap-3">
          {myApplicationQuery.isLoading ? (
            <div className="h-10 w-36 rounded-xl bg-white/10 animate-pulse" />
          ) : myApplication?.status === "PENDING" ? (
            <span className="px-4 py-2.5 rounded-xl bg-amber-400/15 border border-amber-300/35 text-amber-200 text-xs font-extrabold inline-flex items-center gap-2">
              <Clock size={14} />
              <span>Application Pending Review</span>
            </span>
          ) : myApplication?.status === "APPROVED" ? (
            <span className="px-4 py-2.5 rounded-xl bg-emerald-400/15 border border-emerald-300/35 text-emerald-200 text-xs font-extrabold inline-flex items-center gap-2">
              <CheckCircle2 size={14} />
              <span>Volunteer Approved</span>
            </span>
          ) : (
            <div className="flex flex-wrap items-center gap-2.5">
              {myApplication?.status === "REJECTED" && (
                <span className="px-3 py-2 rounded-xl bg-rose-500/20 border border-rose-400/30 text-rose-200 text-xs font-extrabold">
                  Previously Declined
                </span>
              )}
              <button
                type="button"
                onClick={() => setIsVolunteerModalOpen(true)}
                className="btn-primary px-5 py-3 rounded-xl text-white text-xs font-extrabold inline-flex items-center gap-2 cursor-pointer"
              >
                <Award size={15} />
                <span>
                  {myApplication?.status === "REJECTED"
                    ? "Reapply as Volunteer"
                    : "Apply to Volunteer"}
                </span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Split Grid: Recent Tickets List + Verification Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 7 Cols: Recent Tickets */}
        <div className="lg:col-span-7 dash-card overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">Recent Tickets</h2>
              <p className="text-xs text-slate-400">
                Click any ticket to view timeline, photos, or chat with staff
              </p>
            </div>
            <span className="text-xs font-extrabold text-indigo-600">
              {tickets.length} Total
            </span>
          </div>

          {isLoading ? (
            <div className="p-6 space-y-3 animate-pulse">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-16 rounded-2xl bg-slate-100" />
              ))}
            </div>
          ) : isError ? (
            <div className="p-8 text-center text-sm text-rose-600 font-semibold">
              {error?.message || "Failed to load your tickets."}
            </div>
          ) : tickets.length === 0 ? (
            <div className="p-10 text-center">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-3">
                <Ticket size={22} />
              </div>
              <p className="text-sm font-extrabold text-slate-800">
                No reported tickets yet
              </p>
              <p className="text-xs text-slate-400 mt-1 mb-4">
                Spotted an issue on campus? Submit a ticket in seconds.
              </p>
              <button
                type="button"
                onClick={onOpenReportModal}
                className="btn-primary px-5 py-2.5 rounded-xl text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus size={14} />
                Report a Problem
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {tickets.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onSelectTicket(t.id)}
                  className="w-full text-left p-4 px-6 flex items-center justify-between gap-4 hover:bg-slate-50/90 transition cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-extrabold text-indigo-600">
                        #{t.ticketCode}
                      </span>
                      <h4 className="text-sm font-extrabold text-slate-900 truncate">
                        {t.title}
                      </h4>
                    </div>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      {formatTicketLocation(t.building, t.floor, t.roomNumber)}
                    </p>
                    <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-extrabold border ${PRIORITY_BADGE[t.priority].cls}`}
                      >
                        {PRIORITY_BADGE[t.priority].label}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-400">
                        {CATEGORY_LABEL[t.category]}
                      </span>
                      {t.assignedStaff && (
                        <span className="text-[11px] font-semibold text-slate-500">
                          · {t.assignedStaff.name}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1.5 shrink-0">
                    <span
                      className={`px-3 py-1 rounded-full text-[11px] font-extrabold border ${STATUS_BADGE[t.status].cls}`}
                    >
                      {STATUS_BADGE[t.status].label}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-400 inline-flex items-center gap-1">
                      <Clock size={10} />
                      {formatShortDate(t.createdAt)}
                      <ChevronRight size={11} className="text-indigo-500" />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right 5 Cols: Resolution Verification Card */}
        <div className="lg:col-span-5 dash-card p-6 space-y-5">
          {!pendingVerifyTicket ? (
            <div className="py-8 text-center">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3">
                <CheckCircle2 size={22} />
              </div>
              <h3 className="text-base font-extrabold text-slate-900">
                No Pending Verifications
              </h3>
              <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">
                When maintenance marks one of your tickets as Resolved, it will appear here for your final approval.
              </p>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div className="min-w-0 pr-2">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-600 block">
                    Action Required · Verify Fix
                  </span>
                  <h3 className="text-base font-extrabold text-slate-900 truncate">
                    #{pendingVerifyTicket.ticketCode} · {pendingVerifyTicket.title}
                  </h3>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-teal-50 text-teal-700 border border-teal-200 shrink-0">
                  Resolved
                </span>
              </div>

              {/* Staff Resolution Meta */}
              <div className="grid grid-cols-2 gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-100 text-xs">
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">
                    Resolved By
                  </span>
                  <b className="text-slate-800 mt-0.5 block truncate">
                    {pendingVerifyTicket.assignedStaff?.name || "Maintenance Staff"}
                  </b>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">
                    Resolved At
                  </span>
                  <b className="text-slate-800 mt-0.5 block">
                    {pendingVerifyTicket.resolvedAt
                      ? formatShortDate(pendingVerifyTicket.resolvedAt)
                      : "Recently"}
                  </b>
                </div>
              </div>

              {/* Before / After Photos */}
              {(pendingVerifyTicket.attachmentUrls[0] ||
                pendingVerifyTicket.resolutionProofUrls[0]) && (
                <div className="grid grid-cols-11 gap-2 items-center">
                  <div className="col-span-5">
                    <span className="text-[11px] font-bold text-slate-600 block mb-1.5">
                      Before
                    </span>
                    <div className="rounded-xl overflow-hidden border border-slate-200 relative h-24 bg-slate-100 flex items-center justify-center text-[11px] text-slate-400">
                      {pendingVerifyTicket.attachmentUrls[0] ? (
                        <Image
                          src={pendingVerifyTicket.attachmentUrls[0]}
                          alt="Before repair"
                          fill
                          unoptimized
                          className="object-cover"
                        />
                      ) : (
                        "No photo"
                      )}
                    </div>
                  </div>
                  <div className="col-span-1 flex justify-center text-indigo-500">
                    <ArrowRight size={15} />
                  </div>
                  <div className="col-span-5">
                    <span className="text-[11px] font-bold text-slate-600 block mb-1.5">
                      After Fix
                    </span>
                    <div className="rounded-xl overflow-hidden border border-emerald-300 relative h-24 bg-emerald-50/40 flex items-center justify-center text-[11px] text-slate-400">
                      {pendingVerifyTicket.resolutionProofUrls[0] ? (
                        <Image
                          src={pendingVerifyTicket.resolutionProofUrls[0]}
                          alt="After repair proof"
                          fill
                          unoptimized
                          className="object-cover"
                        />
                      ) : (
                        "No photo"
                      )}
                    </div>
                  </div>
                </div>
              )}

              {pendingVerifyTicket.resolutionNote && (
                <div>
                  <span className="text-[11px] font-bold text-slate-600 block mb-1">
                    Staff Resolution Note
                  </span>
                  <p className="p-3 rounded-xl bg-indigo-50/50 border border-indigo-100 text-xs font-medium text-slate-700">
                    &ldquo;{pendingVerifyTicket.resolutionNote}&rdquo;
                  </p>
                </div>
              )}

              {/* Star Rating & Feedback / Rejection Reason */}
              <div className="space-y-3 pt-1">
                <div>
                  <span className="text-[11px] font-bold text-slate-600 block mb-1.5">
                    Rate Repair Quality (1–5)
                  </span>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        aria-label={`Rate ${star} stars`}
                        className="p-1 cursor-pointer transition hover:scale-110"
                      >
                        <Star
                          size={20}
                          className={
                            star <= rating
                              ? "fill-amber-400 text-amber-400"
                              : "text-slate-300"
                          }
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">
                    Feedback (Optional) or Reopen Reason (Required to Reopen)
                  </label>
                  <textarea
                    rows={2}
                    value={noteInput}
                    onChange={(e) => {
                      setNoteInput(e.target.value);
                      if (verifyError) setVerifyError("");
                    }}
                    placeholder="Share feedback or explain what still needs fixing..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs font-medium text-slate-800 outline-none focus:bg-white focus:border-indigo-500"
                  />
                  {verifyError && (
                    <p className="text-[11px] font-semibold text-rose-500 mt-1">
                      {verifyError}
                    </p>
                  )}
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100">
                <p className="text-xs font-extrabold text-slate-900 mb-3">
                  Verify the Resolution: Is the problem solved?
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    disabled={verifyMutation.isPending}
                    onClick={() => handleVerify(true)}
                    className="py-3 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-xs shadow-md shadow-emerald-500/20 transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    <span>Yes, Verified</span>
                    <Check size={14} />
                  </button>
                  <button
                    type="button"
                    disabled={verifyMutation.isPending}
                    onClick={() => handleVerify(false)}
                    className="py-3 px-4 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 font-extrabold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    <span>No, Reopen</span>
                    <RotateCcw size={13} />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
      <VolunteerApplyModal
        isOpen={isVolunteerModalOpen}
        defaultDepartment={userDepartment}
        onClose={() => setIsVolunteerModalOpen(false)}
      />
    </section>
  );
}
