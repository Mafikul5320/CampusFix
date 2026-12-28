"use client";

import { ChangeEvent, useEffect, useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  ClipboardList,
  Clock,
  Loader2,
  MapPin,
  MessageSquare,
  Phone,
  Play,
  Send,
  Sparkles,
  Star,
  Trash2,
  User as UserIcon,
  Wrench,
} from "lucide-react";
import StaffImpactCertificatesSection from "@/components/dashboard/StaffImpactCertificatesSection";
import AnimatedCounter from "@/components/ui/motion/AnimatedCounter";
import KpiMineralCard from "@/components/ui/motion/KpiMineralCard";
import StaggerContainer from "@/components/ui/motion/StaggerContainer";
import StaggerItem from "@/components/ui/motion/StaggerItem";
import { useUploadImagesMutation } from "@/hooks/useAdmin";
import { useTicketsQuery, useUpdateStatusMutation } from "@/hooks/useTickets";
import {
  CATEGORY_LABEL,
  formatTicketLocation,
  PRIORITY_BADGE,
  STATUS_BADGE,
} from "@/lib/validations/ticket.schema";
import { IAuthUser } from "@/types/auth";
import { TicketPriority } from "@/types/ticket";

interface StaffDashboardViewProps {
  user: IAuthUser;
  debouncedSearch: string;
  initialSelectedTicketId?: string | null;
  onSelectTicket: (ticketId: string) => void;
  onOpenAssignedQueue: () => void;
}

interface PreviewFile {
  file: File;
  previewUrl: string;
}

const PRIORITY_RANK: Record<TicketPriority, number> = {
  CRITICAL: 4,
  HIGH: 3,
  MEDIUM: 2,
  LOW: 1,
};

const QUICK_RESOLUTION_TEMPLATES = [
  "Replaced faulty component and tested full operation.",
  "Repaired power/wiring connection and verified safety.",
  "Reconfigured network/AV setup and confirmed working.",
  "Cleaned, calibrated, and completed preventive check.",
] as const;

export default function StaffDashboardView({
  user,
  debouncedSearch,
  initialSelectedTicketId,
  onSelectTicket,
  onOpenAssignedQueue,
}: StaffDashboardViewProps) {
  const prefersReduced = useReducedMotion();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [resolutionNote, setResolutionNote] = useState("");
  const [noteError, setNoteError] = useState("");
  const [proofFiles, setProofFiles] = useState<PreviewFile[]>([]);

  const { data, isLoading, isError, error } = useTicketsQuery({
    search: debouncedSearch,
    limit: 100,
  });
  const uploadMutation = useUploadImagesMutation();
  const updateStatusMutation = useUpdateStatusMutation();

  const tickets = data?.tickets ?? [];

  const activeWorkTickets = tickets
    .filter((t) => t.status === "ASSIGNED" || t.status === "IN_PROGRESS")
    .sort((a, b) => PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority]);

  const completedTickets = tickets.filter(
    (t) => t.status === "RESOLVED" || t.status === "CLOSED"
  );

  const pendingStartCount = tickets.filter((t) => t.status === "ASSIGNED").length;
  const inProgressCount = tickets.filter((t) => t.status === "IN_PROGRESS").length;
  const awaitingVerifyCount = tickets.filter((t) => t.status === "RESOLVED").length;
  const closedCount = tickets.filter((t) => t.status === "CLOSED").length;

  const ratedTickets = tickets.filter((t) => typeof t.rating === "number");
  const avgRating =
    ratedTickets.length > 0
      ? (
        ratedTickets.reduce((sum, t) => sum + (t.rating ?? 0), 0) /
        ratedTickets.length
      ).toFixed(1)
      : null;

  const preferredId = selectedId ?? initialSelectedTicketId ?? null;
  const activeTicket =
    (preferredId ? tickets.find((t) => t.id === preferredId) : undefined) ||
    activeWorkTickets.find((t) => t.status === "IN_PROGRESS") ||
    activeWorkTickets[0] ||
    tickets[0] ||
    null;

  useEffect(() => {
    return () => {
      proofFiles.forEach((f) => URL.revokeObjectURL(f.previewUrl));
    };
  }, [proofFiles]);

  const handleProofSelected = (e: ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files ?? []);
    if (selected.length === 0) return;

    const remaining = Math.max(0, 5 - proofFiles.length);
    const next = selected.slice(0, remaining).map((file) => ({
      file,
      previewUrl: URL.createObjectURL(file),
    }));
    setProofFiles((prev) => [...prev, ...next]);
    e.target.value = "";
  };

  const removeProof = (index: number) => {
    setProofFiles((prev) => {
      const target = prev[index];
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((_, idx) => idx !== index);
    });
  };

  const applyTemplate = (template: string) => {
    setNoteError("");
    setResolutionNote((prev) =>
      prev.trim() ? `${prev.trim()} ${template}` : template
    );
  };

  const handleStartWork = () => {
    if (!activeTicket || activeTicket.status !== "ASSIGNED") return;
    updateStatusMutation.mutate({
      id: activeTicket.id,
      payload: { status: "IN_PROGRESS" },
    });
  };

  const handleSubmitResolution = async () => {
    if (!activeTicket || activeTicket.status !== "IN_PROGRESS") return;

    const trimmed = resolutionNote.trim();
    if (!trimmed) {
      setNoteError("Please describe what was repaired before marking as Resolved.");
      return;
    }

    setNoteError("");
    try {
      let resolutionProofUrls: string[] = [];
      if (proofFiles.length > 0) {
        resolutionProofUrls = await uploadMutation.mutateAsync(
          proofFiles.map((p) => p.file)
        );
      }

      await updateStatusMutation.mutateAsync({
        id: activeTicket.id,
        payload: {
          status: "RESOLVED",
          resolutionNote: trimmed,
          resolutionProofUrls,
        },
      });

      setResolutionNote("");
      proofFiles.forEach((f) => URL.revokeObjectURL(f.previewUrl));
      setProofFiles([]);
    } catch {
      // Handled via mutation error toasts
    }
  };

  const isBusy = uploadMutation.isPending || updateStatusMutation.isPending;

  const stepIndex =
    activeTicket?.status === "ASSIGNED"
      ? 1
      : activeTicket?.status === "IN_PROGRESS"
        ? 2
        : 3;

  return (
    <section className="space-y-8 animate-view">
      {/* 4 Staff Workbench KPI Cards */}
      <StaggerContainer className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <StaggerItem>
          <KpiMineralCard
            label="Pending Start"
            value={isLoading ? "–" : <AnimatedCounter value={pendingStartCount} />}
            subtitle="Ready to begin"
            icon={Clock}
            tone="sapphire"
            variant="orbits"
          />
        </StaggerItem>

        <StaggerItem>
          <KpiMineralCard
            label="Active Repairs"
            value={isLoading ? "–" : <AnimatedCounter value={inProgressCount} />}
            subtitle="In progress now"
            icon={Wrench}
            tone="gold"
            variant="ribbons"
          />
        </StaggerItem>

        <StaggerItem>
          <KpiMineralCard
            label="Awaiting Verify"
            value={isLoading ? "–" : <AnimatedCounter value={awaitingVerifyCount} />}
            subtitle="Waiting for sign-off"
            icon={ClipboardCheck}
            tone="rose"
            variant="contours"
          />
        </StaggerItem>

        <StaggerItem>
          <KpiMineralCard
            label={avgRating ? "Staff Rating" : "Verified Closed"}
            value={
              isLoading ? (
                "–"
              ) : avgRating ? (
                <AnimatedCounter value={Number(avgRating)} decimals={1} />
              ) : (
                <AnimatedCounter value={closedCount} />
              )
            }
            subtitle={
              avgRating
                ? `Out of 5 (${ratedTickets.length} reviews)`
                : "Confirmed closed fixes"
            }
            icon={CheckCircle2}
            tone="emerald"
            variant="rosette"
          />
        </StaggerItem>
      </StaggerContainer>

      {/* Main Split Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 7 Cols: Active Job Switcher + Selected Ticket Brief + Recent Feedback */}
        <div className="lg:col-span-7 space-y-6">
          {/* Active Jobs Focus Strip */}
          <div className="dash-card overflow-hidden">
            <div className="px-6 py-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Active Repair Focus
                </h2>
                <p className="text-xs text-slate-400">
                  Showing your urgent &amp; in-progress workbench tasks ({user.department || "Maintenance"})
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenAssignedQueue}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#1E3A8A] text-xs font-extrabold transition cursor-pointer"
              >
                <span>Full Queue ({tickets.length})</span>
                <ArrowRight size={13} />
              </button>
            </div>

            {isLoading ? (
              <div className="p-6 space-y-3 animate-pulse">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="h-16 rounded-2xl bg-slate-100" />
                ))}
              </div>
            ) : isError ? (
              <div className="p-8 text-center text-sm text-rose-600 font-semibold">
                {error?.message || "Failed to load workbench tasks."}
              </div>
            ) : activeWorkTickets.length === 0 ? (
              <div className="p-8 text-center space-y-3">
                <ClipboardList size={28} className="mx-auto text-slate-300" />
                <div className="space-y-1">
                  <p className="text-sm font-extrabold text-slate-800">
                    {debouncedSearch
                      ? "No active repairs match your search"
                      : "No active repairs waiting right now"}
                  </p>
                  <p className="text-xs text-slate-400">
                    {debouncedSearch
                      ? "Try clearing your search or inspect your full assigned queue."
                      : "All assigned tasks are either resolved or closed. Check the full queue for history."}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onOpenAssignedQueue}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#1E3A8A] text-xs font-extrabold transition cursor-pointer"
                >
                  <span>View Full Queue ({tickets.length})</span>
                  <ArrowRight size={13} />
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {activeWorkTickets.slice(0, 6).map((t) => {
                  const isSelected = activeTicket?.id === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setSelectedId(t.id);
                        setNoteError("");
                      }}
                      className={`w-full text-left p-4 px-6 flex items-center justify-between gap-4 transition cursor-pointer ${isSelected ? "bg-[#EFF6FF]/70" : "hover:bg-slate-50"
                        }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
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
                        </div>
                        <h4 className="text-sm font-extrabold text-slate-900 mt-1 truncate">
                          {t.title}
                        </h4>
                        <p className="text-xs text-slate-500 mt-0.5 truncate">
                          {formatTicketLocation(t.building, t.floor, t.roomNumber)} ·{" "}
                          {CATEGORY_LABEL[t.category]}
                        </p>
                      </div>

                      <span
                        className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold shrink-0 ${isSelected
                          ? "btn-primary text-white"
                          : "bg-slate-100 text-slate-600"
                          }`}
                      >
                        {isSelected ? "Active" : "Inspect"}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Selected Ticket Field Inspection Brief */}
          {activeTicket && (
            <div className="dash-card p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#1E3A8A]">
                    Field Inspection Brief
                  </span>
                  <h3 className="text-base font-extrabold text-slate-900">
                    #{activeTicket.ticketCode} — {activeTicket.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectTicket(activeTicket.id)}
                  className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-[#1E3A8A] text-xs font-extrabold inline-flex items-center gap-1.5 transition cursor-pointer"
                >
                  <MessageSquare size={13} />
                  Open Chat &amp; Timeline
                </button>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed bg-slate-50 rounded-2xl p-4 border border-slate-100">
                {activeTicket.description}
              </p>

              <div className="grid sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-2.5">
                  <MapPin size={15} className="text-[#1E3A8A] shrink-0" />
                  <div>
                    <p className="text-[10px] font-bold uppercase text-slate-400">
                      Location
                    </p>
                    <p className="font-extrabold text-slate-800">
                      {formatTicketLocation(
                        activeTicket.building,
                        activeTicket.floor,
                        activeTicket.roomNumber
                      )}
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-2.5">
                  <UserIcon size={15} className="text-[#1E3A8A] shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase text-slate-400">
                      Reporter Contact
                    </p>
                    <p className="font-extrabold text-slate-800 truncate">
                      {activeTicket.reporter.name}
                      {activeTicket.reporter.department
                        ? ` · ${activeTicket.reporter.department}`
                        : ""}
                    </p>
                    {activeTicket.reporter.phone && (
                      <p className="text-[11px] font-semibold text-emerald-700 inline-flex items-center gap-1 mt-0.5">
                        <Phone size={10} />
                        {activeTicket.reporter.phone}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {activeTicket.rejectionReason && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-start gap-2">
                  <AlertTriangle size={15} className="shrink-0 mt-0.5" />
                  <div>
                    <p className="font-extrabold">Reopened by Reporter</p>
                    <p className="mt-0.5">{activeTicket.rejectionReason}</p>
                  </div>
                </div>
              )}

              {activeTicket.attachmentUrls.length > 0 && (
                <div>
                  <p className="text-xs font-extrabold text-slate-700 mb-2">
                    Reporter &ldquo;Before Repair&rdquo; Photos ({activeTicket.attachmentUrls.length})
                  </p>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                    {activeTicket.attachmentUrls.map((url, idx) => (
                      <a
                        key={url}
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        className="relative aspect-square rounded-xl overflow-hidden border border-slate-200 hover:border-[#1E3A8A] transition block bg-slate-100"
                      >
                        <Image
                          src={url}
                          alt={`Issue photo ${idx + 1}`}
                          fill
                          unoptimized
                          className="object-cover"
                        />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Recent Completed Repairs & Feedback */}
          {completedTickets.length > 0 && (
            <div className="dash-card p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-slate-900">
                  Recent Completed Fixes
                </h3>
                <button
                  type="button"
                  onClick={onOpenAssignedQueue}
                  className="text-xs font-bold text-[#1E3A8A] hover:underline cursor-pointer"
                >
                  View all
                </button>
              </div>
              <div className="space-y-2.5">
                {completedTickets.slice(0, 3).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onSelectTicket(t.id)}
                    className="w-full text-left p-3 rounded-2xl bg-slate-50 hover:bg-blue-50/50 border border-slate-100 flex items-center justify-between gap-3 transition cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-slate-800 truncate">
                        #{t.ticketCode} · {t.title}
                      </p>
                      {t.feedback && (
                        <p className="text-[11px] text-slate-500 truncate mt-0.5">
                          &ldquo;{t.feedback}&rdquo;
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {t.rating && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-50 text-amber-700 border border-amber-200">
                          <Star size={10} className="fill-amber-500 text-amber-500" />
                          {t.rating}
                        </span>
                      )}
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${STATUS_BADGE[t.status].cls}`}
                      >
                        {STATUS_BADGE[t.status].label}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right 5 Cols: Step-by-Step Repair Execution Workbench */}
        <div className="lg:col-span-5 dash-card p-6 space-y-5 sticky top-4">
          {!activeTicket ? (
            <div className="py-10 text-center">
              <Wrench size={26} className="mx-auto text-slate-300 mb-2" />
              <p className="text-sm font-extrabold text-slate-800">
                Staff Workbench
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Select an assigned ticket to start work or submit resolution proof.
              </p>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div className="min-w-0 pr-2">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#1E3A8A] block">
                    Execution Workbench
                  </span>
                  <h3 className="text-base font-extrabold text-slate-900 truncate">
                    {activeTicket.title}
                  </h3>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-extrabold bg-blue-50 text-[#1E3A8A] border border-blue-200/80 shrink-0">
                  #{activeTicket.ticketCode}
                </span>
              </div>

              {/* 3-Step Animated Execution Stepper */}
              <div className="grid grid-cols-3 gap-2 text-[10px] font-extrabold text-center">
                {[
                  { step: 1, label: "1. Assigned" },
                  { step: 2, label: "2. Repairing" },
                  { step: 3, label: "3. Verification" },
                ].map((s) => {
                  const reached = stepIndex >= s.step;
                  const current = stepIndex === s.step;
                  return (
                    <div
                      key={s.step}
                      className={`relative py-2 px-2 rounded-xl border transition-colors ${current
                        ? "border-blue-200 text-[#1E3A8A]"
                        : reached
                          ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                          : "bg-[#F7F9FC] border-slate-200 text-slate-400"
                        }`}
                    >
                      {current && (
                        <motion.span
                          layoutId="staff-workbench-step"
                          transition={
                            prefersReduced
                              ? { duration: 0 }
                              : { type: "spring", stiffness: 380, damping: 32 }
                          }
                          className="absolute inset-0 rounded-xl bg-[#EFF6FF] border border-[#1E3A8A]/25"
                        />
                      )}
                      <span className="relative z-10">{s.label}</span>
                    </div>
                  );
                })}
              </div>

              {activeTicket.status === "ASSIGNED" ? (
                <div className="space-y-3">
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Mark this ticket as <b>In Progress</b> once you begin inspecting or repairing the issue at{" "}
                    <b>
                      {formatTicketLocation(
                        activeTicket.building,
                        activeTicket.floor,
                        activeTicket.roomNumber
                      )}
                    </b>
                    .
                  </p>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={handleStartWork}
                    className="w-full py-3.5 rounded-xl btn-primary text-white font-extrabold text-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    {updateStatusMutation.isPending ? (
                      <Loader2 size={15} className="animate-spin" />
                    ) : (
                      <Play size={14} />
                    )}
                    Start Work (Mark In Progress)
                  </button>
                </div>
              ) : activeTicket.status === "IN_PROGRESS" ? (
                <div className="space-y-4">
                  {/* Quick Resolution Templates */}
                  <div>
                    <span className="text-[11px] font-extrabold text-slate-600 inline-flex items-center gap-1 mb-1.5">
                      <Sparkles size={12} className="text-[#8A6518]" />
                      Quick Repair Templates
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {QUICK_RESOLUTION_TEMPLATES.map((tpl) => (
                        <button
                          key={tpl}
                          type="button"
                          disabled={isBusy}
                          onClick={() => applyTemplate(tpl)}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-blue-50 text-slate-600 hover:text-[#1E3A8A] text-[10px] font-bold transition cursor-pointer text-left"
                        >
                          + {tpl}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-extrabold text-slate-700 block mb-1.5">
                      Resolution Details / Note *
                    </label>
                    <textarea
                      rows={3}
                      value={resolutionNote}
                      onChange={(e) => {
                        setResolutionNote(e.target.value);
                        if (noteError) setNoteError("");
                      }}
                      disabled={isBusy}
                      placeholder="Describe what was repaired or replaced..."
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs font-medium text-slate-800 outline-none focus:bg-white focus:border-[#1E3A8A] focus:ring-4 focus:ring-blue-900/10"
                    />
                    {noteError && (
                      <p className="text-[11px] text-rose-500 font-semibold mt-1">
                        {noteError}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="text-xs font-extrabold text-slate-700 block mb-1.5">
                      Upload &ldquo;After Repair&rdquo; Evidence Photo (Optional · Max 5)
                    </label>
                    <label className="block border-2 border-dashed border-slate-300 bg-[#F7F9FC] hover:bg-blue-50/50 hover:border-[#1E3A8A]/45 rounded-2xl p-4 text-center cursor-pointer transition">
                      <Camera size={18} className="mx-auto text-[#1E3A8A] mb-1" />
                      <p className="text-xs font-extrabold text-[#1E3A8A]">
                        Click to attach After Repair Photo
                      </p>
                      <p className="text-[10px] text-slate-400 mt-0.5">
                        {proofFiles.length}/5 selected
                      </p>
                      <input
                        type="file"
                        multiple
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleProofSelected}
                        disabled={isBusy || proofFiles.length >= 5}
                        className="sr-only"
                      />
                    </label>

                    {proofFiles.length > 0 && (
                      <div className="grid grid-cols-4 gap-2 mt-2.5">
                        {proofFiles.map((item, idx) => (
                          <div
                            key={item.previewUrl}
                            className="relative aspect-square rounded-xl overflow-hidden border border-slate-200"
                          >
                            <Image
                              src={item.previewUrl}
                              alt={`Proof ${idx + 1}`}
                              fill
                              unoptimized
                              className="object-cover"
                            />
                            <button
                              type="button"
                              onClick={() => removeProof(idx)}
                              aria-label="Remove proof photo"
                              className="absolute top-1 right-1 w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center cursor-pointer"
                            >
                              <Trash2 size={10} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={handleSubmitResolution}
                    className="w-full py-3.5 rounded-xl btn-primary text-white font-extrabold text-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    {isBusy ? (
                      <>
                        <Loader2 size={15} className="animate-spin" />
                        {uploadMutation.isPending
                          ? "Uploading proof..."
                          : "Submitting..."}
                      </>
                    ) : (
                      <>
                        <Send size={14} />
                        Submit for Verification
                      </>
                    )}
                  </button>
                </div>
              ) : (
                <div className="py-4 space-y-4">
                  <div className="text-center space-y-2">
                    <CheckCircle2 size={26} className="mx-auto text-emerald-500" />
                    <p className="text-xs font-semibold text-slate-600">
                      This ticket is currently{" "}
                      <b>{STATUS_BADGE[activeTicket.status].label}</b>.
                    </p>
                  </div>

                  {activeTicket.resolutionNote && (
                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 text-xs">
                      <p className="font-extrabold text-slate-700 mb-1">
                        Submitted Resolution Note
                      </p>
                      <p className="text-slate-600">{activeTicket.resolutionNote}</p>
                    </div>
                  )}

                  {activeTicket.resolutionProofUrls.length > 0 && (
                    <div className="grid grid-cols-4 gap-2">
                      {activeTicket.resolutionProofUrls.map((url, idx) => (
                        <a
                          key={url}
                          href={url}
                          target="_blank"
                          rel="noreferrer"
                          className="relative aspect-square rounded-xl overflow-hidden border border-slate-200 block"
                        >
                          <Image
                            src={url}
                            alt={`Resolution proof ${idx + 1}`}
                            fill
                            unoptimized
                            className="object-cover"
                          />
                        </a>
                      ))}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => onSelectTicket(activeTicket.id)}
                    className="w-full px-4 py-2.5 rounded-xl bg-blue-50 text-[#1E3A8A] font-extrabold text-xs hover:bg-blue-100 transition cursor-pointer"
                  >
                    View Full Details &amp; Comments
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Staff Impact & LinkedIn-Ready Certificate Milestones */}
      <StaffImpactCertificatesSection user={user} />
    </section>
  );
}
