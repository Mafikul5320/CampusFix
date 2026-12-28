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
import { ConfirmActionDialog } from "@/components/ui/ConfirmActionDialog";
import AnimatedCounter from "@/components/ui/motion/AnimatedCounter";
import KpiMineralCard from "@/components/ui/motion/KpiMineralCard";
import StaggerContainer from "@/components/ui/motion/StaggerContainer";
import StaggerItem from "@/components/ui/motion/StaggerItem";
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
  const [isRejectConfirmOpen, setIsRejectConfirmOpen] = useState(false);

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
          setIsRejectConfirmOpen(false);
        },
      }
    );
  };

  const handleRequestReopen = () => {
    if (!pendingVerifyTicket) return;
    if (!noteInput.trim()) {
      setVerifyError("Please describe why the issue is not fixed before reopening.");
      return;
    }
    setVerifyError("");
    setIsRejectConfirmOpen(true);
  };

  return (
    <section className="space-y-8 animate-view">
      {/* 4 KPI Summary Cards */}
      <StaggerContainer className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <StaggerItem>
          <KpiMineralCard
            label="Total Tickets"
            value={isLoading ? "–" : <AnimatedCounter value={totalCount} />}
            subtitle="All submitted reports"
            icon={Ticket}
            tone="sapphire"
            variant="spirograph"
          />
        </StaggerItem>

        <StaggerItem>
          <KpiMineralCard
            label="Open / Reopened"
            value={isLoading ? "–" : <AnimatedCounter value={openCount} />}
            subtitle="Waiting for assignment"
            icon={AlertCircle}
            tone="rose"
            variant="contours"
          />
        </StaggerItem>

        <StaggerItem>
          <KpiMineralCard
            label="In Progress"
            value={isLoading ? "–" : <AnimatedCounter value={inProgressCount} />}
            subtitle="Active with staff"
            icon={Wrench}
            tone="gold"
            variant="ribbons"
          />
        </StaggerItem>

        <StaggerItem>
          <KpiMineralCard
            label="Completed Fixes"
            value={isLoading ? "–" : <AnimatedCounter value={resolvedCount} />}
            subtitle="Verified & resolved"
            icon={CheckCircle2}
            tone="emerald"
            variant="rosette"
          />
        </StaggerItem>
      </StaggerContainer>

      {/* Volunteer Program Editorial Banner (Royal Sapphire Navy & Champagne Gold) */}
      <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1E3A8A] via-[#1B357A] to-[#172554] border border-[#D4AF37]/45 p-6 md:p-7 shadow-[0_18px_42px_-16px_rgba(30,58,138,0.42)] flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="grid-pattern pointer-events-none absolute inset-0 opacity-35" />

        <div className="relative z-10 flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#FDF8EC]/15 border border-[#D4AF37]/50 text-[#F3DC9B] flex items-center justify-center shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] transition-transform duration-300 group-hover:scale-105">
            <Award size={22} strokeWidth={1.75} />
          </div>

          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-[#D4AF37]/40 text-[10.5px] font-extrabold uppercase tracking-wider text-[#F3DC9B] mb-2">
              <Sparkles size={11} strokeWidth={1.75} />
              <span>Campus Volunteer Program</span>
            </div>

            <h2 className="text-lg md:text-xl font-extrabold text-white tracking-tight">
              Become a Campus Support Volunteer &mdash;{" "}
              <span className="text-[#F3DC9B]">Earn Verified Certificates</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-200/95 mt-1.5 max-w-2xl leading-relaxed">
              Join CampusFix field support to resolve student issues, accumulate
              verified credit hours, and unlock LinkedIn-ready credentials.
            </p>

            <div className="flex flex-wrap items-center gap-2 mt-3.5">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 border border-white/20 text-[11px] font-bold text-slate-100">
                <Award size={11} className="text-amber-300" />
                Bronze &middot; 10+ hrs
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 border border-white/20 text-[11px] font-bold text-slate-100">
                <Award size={11} className="text-slate-200" />
                Silver &middot; 25+ hrs
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FDF8EC]/15 border border-[#D4AF37]/45 text-[11px] font-bold text-[#F3DC9B]">
                <Award size={11} className="text-[#F3DC9B]" />
                Gold &middot; 50+ hrs
              </span>
            </div>

            {myApplication?.status === "REJECTED" && myApplication.adminNote && (
              <p className="mt-3 text-xs text-rose-100 bg-rose-500/20 border border-rose-300/35 px-3 py-1.5 rounded-xl inline-block">
                <b>Admin Note:</b> {myApplication.adminNote}
              </p>
            )}
          </div>
        </div>

        <div className="relative z-10 shrink-0 flex flex-wrap items-center gap-3">
          {myApplicationQuery.isLoading ? (
            <div className="h-10 w-36 rounded-xl bg-white/15 animate-pulse" />
          ) : myApplication?.status === "PENDING" ? (
            <span className="px-4 py-2.5 rounded-xl bg-white/12 border border-[#D4AF37]/45 text-[#F3DC9B] text-xs font-extrabold inline-flex items-center gap-2">
              <Clock size={14} />
              <span>Application Pending Review</span>
            </span>
          ) : myApplication?.status === "APPROVED" ? (
            <span className="px-4 py-2.5 rounded-xl bg-emerald-500/20 border border-emerald-300/40 text-emerald-100 text-xs font-extrabold inline-flex items-center gap-2">
              <CheckCircle2 size={14} />
              <span>Volunteer Approved</span>
            </span>
          ) : (
            <div className="flex flex-wrap items-center gap-2.5">
              {myApplication?.status === "REJECTED" && (
                <span className="px-3 py-2 rounded-xl bg-rose-500/20 border border-rose-300/40 text-rose-100 text-xs font-extrabold">
                  Previously Declined
                </span>
              )}
              <button
                type="button"
                onClick={() => setIsVolunteerModalOpen(true)}
                className="group/cta px-5 py-3 rounded-xl bg-white text-[#1E3A8A] hover:bg-slate-50 text-xs font-extrabold inline-flex items-center gap-2 cursor-pointer shadow-sm transition active:scale-[0.98]"
              >
                <Award size={15} strokeWidth={1.75} />
                <span>
                  {myApplication?.status === "REJECTED"
                    ? "Reapply as Volunteer"
                    : "Apply to Volunteer"}
                </span>
                <ArrowRight
                  size={14}
                  className="group-hover/cta:translate-x-1 transition-transform duration-200"
                />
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
            <span className="text-xs font-extrabold text-[#1E3A8A]">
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
              <div className="w-12 h-12 rounded-2xl bg-blue-50/85 border border-blue-100 text-[#1E3A8A] flex items-center justify-center mx-auto mb-3">
                <Ticket size={22} />
              </div>
              <p className="text-sm font-extrabold text-slate-800">
                No tickets reported yet
              </p>
              <p className="text-xs text-slate-400 mt-1 mb-4 max-w-sm mx-auto">
                Spot a broken fan, projector, or Wi-Fi issue? Submit a report in under a minute.
              </p>
              <button
                type="button"
                onClick={onOpenReportModal}
                className="btn-primary px-5 py-2.5 rounded-xl text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Plus size={14} />
                Report an Issue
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
                      <span className="text-[11px] font-extrabold text-[#1E3A8A]">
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
                      <ChevronRight size={11} className="text-[#1E3A8A]" />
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
                When staff mark a ticket as Awaiting Verification, it will appear here for your final approval.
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
                <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-teal-50 text-teal-700 border border-teal-200 shrink-0 whitespace-nowrap">
                  Awaiting Verification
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
                  <div className="col-span-1 flex justify-center text-[#1E3A8A]">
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
                  <p className="p-3 rounded-xl bg-blue-50/55 border border-blue-100 text-xs font-medium text-slate-700">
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
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs font-medium text-slate-800 outline-none focus:bg-white focus:border-[#1E3A8A] focus:ring-4 focus:ring-blue-900/10"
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
                    className="btn-primary py-3 px-4 rounded-xl text-white font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60 whitespace-nowrap"
                  >
                    <span>Approve &amp; Close Ticket</span>
                    <Check size={14} />
                  </button>
                  <button
                    type="button"
                    disabled={verifyMutation.isPending}
                    onClick={handleRequestReopen}
                    className="btn-secondary py-3 px-4 rounded-xl text-rose-700 border-rose-200 hover:bg-rose-50 hover:border-rose-300 font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60 whitespace-nowrap"
                  >
                    <span>Reopen Request</span>
                    <RotateCcw size={13} />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
      <ConfirmActionDialog
        isOpen={isRejectConfirmOpen}
        onClose={() => setIsRejectConfirmOpen(false)}
        onConfirm={() => handleVerify(false)}
        title="Reopen Resolved Ticket?"
        description={
          pendingVerifyTicket
            ? `Ticket #${pendingVerifyTicket.ticketCode} will be rejected and returned to campus maintenance staff for rework.`
            : "This ticket will be returned to maintenance staff for rework."
        }
        confirmLabel="Yes, Reopen Ticket"
        cancelLabel="Cancel"
        variant="danger"
        isPending={verifyMutation.isPending}
      />
      <VolunteerApplyModal
        isOpen={isVolunteerModalOpen}
        defaultDepartment={userDepartment}
        onClose={() => setIsVolunteerModalOpen(false)}
      />
    </section>
  );
}
