"use client";

import { useState } from "react";
import {
  ArrowRight,
  BarChart3,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  GitBranch,
  Layers,
  Lock,
  MessageSquare,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Wrench,
  Zap,
} from "lucide-react";
import ScrollReveal from "@/components/home/ScrollReveal";

type FeatureGroup = "ALL" | "REPORTING" | "WORKBENCH" | "ADMIN" | "TRUST";

interface PlatformFeature {
  title: string;
  group: Exclude<FeatureGroup, "ALL">;
  badge: string;
  desc: string;
  highlights: string[];
  icon: typeof Zap;
  gradient: string;
}

const FEATURE_GROUPS: { key: FeatureGroup; label: string }[] = [
  { key: "ALL", label: "All Features" },
  { key: "REPORTING", label: "Issue Intake" },
  { key: "WORKBENCH", label: "Staff Workbench" },
  { key: "ADMIN", label: "Admin & Volunteers" },
  { key: "TRUST", label: "Chat & Verification" },
];

const PLATFORM_FEATURES: PlatformFeature[] = [
  {
    title: "AI Photo Intake",
    group: "REPORTING",
    badge: "Vision AI",
    desc: "Snap a campus photo and let the assistant extract details, category, priority, and room location.",
    highlights: ["Photo-to-ticket draft", "One-tap preset prompts"],
    icon: Camera,
    gradient: "bg-blue-50/85 border-blue-100/90 text-[#1E3A8A] ring-1 ring-inset ring-white/85",
  },
  {
    title: "#NUB Ticket Tracking",
    group: "REPORTING",
    badge: "Live Status",
    desc: "Every submitted issue gets a permanent #NUB code searchable across public and dashboard views.",
    highlights: ["8 campus categories", "Real-time milestone timeline"],
    icon: Zap,
    gradient: "bg-[#FDF8EC] border-[#EBD8A7] text-[#8A6518] ring-1 ring-inset ring-white/90",
  },
  {
    title: "Queue & Workbench",
    group: "WORKBENCH",
    badge: "Dual Workflow",
    desc: "Separate urgency triage from step-by-step repair execution with quick templates and reporter details.",
    highlights: ["Quick repair templates", "Reporter contact summary"],
    icon: Wrench,
    gradient: "bg-amber-50/85 border-amber-200/80 text-amber-700 ring-1 ring-inset ring-white/85",
  },
  {
    title: "After-Repair Photo Proof",
    group: "WORKBENCH",
    badge: "Visual Proof",
    desc: "Technicians upload resolution notes and proof photos before marking a ticket Awaiting Verification.",
    highlights: ["Before vs after photos", "Required resolution note"],
    icon: ClipboardCheck,
    gradient: "bg-emerald-50/85 border-emerald-200/80 text-emerald-700 ring-1 ring-inset ring-white/85",
  },
  {
    title: "Workload-Aware Dispatch",
    group: "ADMIN",
    badge: "Smart Assign",
    desc: "Admins view active ticket counts per staff member before assigning tasks or updating priority.",
    highlights: ["Active workload bars", "Priority adjustment"],
    icon: BarChart3,
    gradient: "bg-blue-50/85 border-blue-100/90 text-[#1E3A8A] ring-1 ring-inset ring-white/85",
  },
  {
    title: "Volunteer QR Credentials",
    group: "ADMIN",
    badge: "LinkedIn Ready",
    desc: "Review Campus Support Volunteer applications and award Bronze, Silver, and Gold QR-verified certificates.",
    highlights: ["Credit hours by priority", "Public QR registry"],
    icon: Lock,
    gradient: "bg-rose-50/85 border-rose-200/80 text-rose-600 ring-1 ring-inset ring-white/85",
  },
  {
    title: "Live Ticket Chat",
    group: "TRUST",
    badge: "Synced Thread",
    desc: "Keep clarifications, room access notes, and technician updates attached directly inside each ticket.",
    highlights: ["Reporter, staff & admin", "Synced discussion history"],
    icon: MessageSquare,
    gradient: "bg-slate-100/90 border-slate-200/90 text-slate-700 ring-1 ring-inset ring-white/85",
  },
  {
    title: "Reporter Sign-Off Loop",
    group: "TRUST",
    badge: "Verified QA",
    desc: "Reporters approve completed fixes with 1–5 star ratings or reopen tickets for follow-up.",
    highlights: ["1–5 star repair rating", "One-tap reopen flow"],
    icon: ShieldCheck,
    gradient: "bg-teal-50/85 border-teal-200/80 text-teal-700 ring-1 ring-inset ring-white/85",
  },
];

interface LifecycleStage {
  code: string;
  label: string;
  actor: string;
  pillCls: string;
  detail: string;
  action: string;
}

const LIFECYCLE_STAGES: LifecycleStage[] = [
  {
    code: "OPEN",
    label: "1. Open",
    actor: "Student / Faculty",
    pillCls: "bg-sky-50 text-sky-700 border-sky-200",
    detail:
      "A student or faculty member reports the campus issue with location metadata, priority, and before-repair photos.",
    action: "Logged into TicketHistory with a unique #NUB ticket code.",
  },
  {
    code: "ASSIGNED",
    label: "2. Assigned",
    actor: "Administrator",
    pillCls: "bg-blue-50 text-[#1E3A8A] border-blue-200/80",
    detail:
      "An administrator reviews active technician workloads, updates priority if needed, and assigns the ticket to staff.",
    action: "Appears immediately in the technician's Assigned Queue.",
  },
  {
    code: "IN_PROGRESS",
    label: "3. In Progress",
    actor: "Maintenance / Volunteer",
    pillCls: "bg-amber-50 text-amber-700 border-amber-200",
    detail:
      "The technician selects Start Work in the Maintenance Workbench to indicate active on-site repair.",
    action: "Reporter sees live In Progress status and can chat with staff.",
  },
  {
    code: "RESOLVED",
    label: "4. Awaiting Verification",
    actor: "Maintenance / Volunteer",
    pillCls: "bg-teal-50 text-teal-700 border-teal-200",
    detail:
      "Technician adds a repair summary, attaches after-repair photos, and submits the fix for reporter review.",
    action: "Reporter receives Yes, Verified and No, Reopen controls.",
  },
  {
    code: "CLOSED",
    label: "5. Closed",
    actor: "Original Reporter",
    pillCls: "bg-emerald-50 text-emerald-700 border-emerald-200",
    detail:
      "Reporter approves the fix with a 1–5 star rating, or reopens the ticket with a note explaining what remains unresolved.",
    action: "Verified ticket closes and accredited volunteer credit hours are counted.",
  },
];

export default function FeaturesContent() {
  const [activeGroup, setActiveGroup] = useState<FeatureGroup>("ALL");
  const [activeStageCode, setActiveStageCode] = useState<string>("OPEN");

  const visibleFeatures =
    activeGroup === "ALL"
      ? PLATFORM_FEATURES
      : PLATFORM_FEATURES.filter((f) => f.group === activeGroup);

  const activeStage =
    LIFECYCLE_STAGES.find((s) => s.code === activeStageCode) ??
    LIFECYCLE_STAGES[0];

  return (
    <div className="bg-slate-50">
      {/* Overlapping Interactive Feature Explorer */}
      <section className="relative z-20 -mt-24 px-4 md:px-8 max-w-7xl mx-auto">
        <ScrollReveal>
          <div className="bg-white/95 rounded-[2rem] border border-slate-200/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_20px_50px_-24px_rgba(30,58,138,0.2)] p-6 md:p-10 backdrop-blur-xl space-y-8">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-6">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#1E3A8A]">
                  <Layers size={13} />
                  System Architecture
                </span>
                <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 mt-1">
                  Everything required to run campus operations
                </h2>
              </div>

              <div className="flex flex-wrap gap-2">
                {FEATURE_GROUPS.map((g) => {
                  const active = g.key === activeGroup;
                  return (
                    <button
                      key={g.key}
                      type="button"
                      onClick={() => setActiveGroup(g.key)}
                      className={`px-4 py-2 rounded-full text-xs font-extrabold border transition cursor-pointer ${
                        active
                          ? "btn-primary text-white border-transparent shadow-xs"
                          : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-blue-50/70 hover:text-[#1E3A8A]"
                      }`}
                    >
                      {g.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {visibleFeatures.map((feat) => (
                <div
                  key={feat.title}
                  className="feature-card rounded-2xl border border-slate-200/85 bg-white p-6 flex flex-col justify-between gap-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-5">
                      <div
                        className={`w-12 h-12 rounded-2xl border ${feat.gradient} flex items-center justify-center shadow-[0_1px_2px_rgba(15,23,42,0.04)]`}
                      >
                        <feat.icon size={20} />
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-[#FDF8EC] text-[#8A6518] border border-[#EBD8A7]">
                        {feat.badge}
                      </span>
                    </div>

                    <h3 className="text-base font-extrabold text-slate-900 mb-2">
                      {feat.title}
                    </h3>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      {feat.desc}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 space-y-1.5">
                    {feat.highlights.map((h) => (
                      <div
                        key={h}
                        className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700"
                      >
                        <CheckCircle2
                          size={12}
                          className="text-emerald-500 shrink-0"
                        />
                        <span>{h}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* Interactive Ticket Lifecycle Visualizer */}
      <section className="py-20 md:py-24 px-4 md:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-blue-50 text-[#1E3A8A] border border-blue-100 mb-3">
            <GitBranch size={13} />
            Interactive Lifecycle
          </span>
          <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
            Follow a ticket from{" "}
            <span className="text-[#1E3A8A]">report to sign-off</span>
          </h2>
          <p className="text-slate-500 text-sm md:text-base mt-2">
            Click any stage below to inspect the owner, audit log event, and
            live state transition.
          </p>
        </div>

        <div className="vis-card p-6 md:p-10 space-y-8">
          {/* Stage Buttons */}
          <div className="flex flex-wrap justify-center gap-2.5">
            {LIFECYCLE_STAGES.map((stage, idx) => {
              const selected = stage.code === activeStageCode;
              return (
                <div key={stage.code} className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveStageCode(stage.code)}
                    className={`px-4 py-2.5 rounded-full text-xs font-extrabold border transition cursor-pointer ${
                      selected
                        ? "btn-primary text-white border-transparent shadow-xs"
                        : "bg-slate-50 border-slate-200 text-slate-700 hover:border-blue-300 hover:text-[#1E3A8A]"
                    }`}
                  >
                    {stage.label}
                  </button>
                  {idx < LIFECYCLE_STAGES.length - 1 && (
                    <ArrowRight
                      size={14}
                      className="hidden sm:inline text-slate-300"
                    />
                  )}
                </div>
              );
            })}
          </div>

          {/* Stage Inspector */}
          <div className="rounded-3xl bg-slate-50 border border-slate-200/80 p-6 md:p-8 grid md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-7 space-y-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-extrabold border ${activeStage.pillCls}`}
                >
                  {activeStage.code}
                </span>
                <span className="text-xs font-bold text-slate-500">
                  Action Owner:{" "}
                  <b className="text-slate-800">{activeStage.actor}</b>
                </span>
              </div>
              <h3 className="text-xl md:text-2xl font-extrabold text-slate-900">
                {activeStage.label}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {activeStage.detail}
              </p>
            </div>

            <div className="md:col-span-5 rounded-2xl bg-gradient-to-br from-[#1E40AF] via-[#1E3A8A] to-[#172554] border border-[#D4AF37]/40 text-white p-5 space-y-3 relative overflow-hidden shadow-[0_12px_28px_-12px_rgba(30,58,138,0.35)]">
              <div className="flex items-center gap-2 text-xs font-extrabold text-[#F3DC9B] uppercase tracking-wider">
                <Sparkles size={13} />
                System Side-Effect
              </div>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                {activeStage.action}
              </p>
              <div className="pt-2 border-t border-white/15 flex items-center gap-2 text-[11px] text-slate-200 font-semibold">
                <RotateCcw size={12} className="text-[#F3DC9B]" />
                <span>Reopening at stage 4 returns the ticket to Reopened</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
