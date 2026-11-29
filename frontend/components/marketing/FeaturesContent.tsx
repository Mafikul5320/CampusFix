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
  { key: "ALL",       label: "All Systems" },
  { key: "REPORTING", label: "Intake & Reporting" },
  { key: "WORKBENCH", label: "Staff Workbench" },
  { key: "ADMIN",     label: "Admin & Dispatch" },
  { key: "TRUST",     label: "Trust & Verification" },
];

const PLATFORM_FEATURES: PlatformFeature[] = [
  {
    title: "Multi-Photo Problem Intake",
    group: "REPORTING",
    badge: "Cloudinary Powered",
    desc: "Attach up to 5 Before-Repair images alongside exact Building, Floor, Room Number, Category, and Urgency tags.",
    highlights: ["8 campus categories", "Instant preview & upload"],
    icon: Camera,
    gradient: "from-indigo-500 to-blue-500",
  },
  {
    title: "Sequential #NUB Ticket Codes",
    group: "REPORTING",
    badge: "Unique Identity",
    desc: "Every submitted problem gets a permanent #NUB-XXXX code searchable across public previews and role dashboards.",
    highlights: ["Search by room or code", "Live status badges"],
    icon: Zap,
    gradient: "from-sky-500 to-cyan-500",
  },
  {
    title: "Split Staff Workbench & Queue",
    group: "WORKBENCH",
    badge: "Dual Workflow",
    desc: "Dedicated /dashboard/assigned-queue for priority triage and /dashboard Workbench for step-by-step repair execution.",
    highlights: ["Quick repair templates", "Reporter contact card"],
    icon: Wrench,
    gradient: "from-amber-400 to-orange-500",
  },
  {
    title: "After-Repair Photo Evidence",
    group: "WORKBENCH",
    badge: "Visual Proof",
    desc: "Technicians upload resolution notes and After-Repair photos before moving any ticket into Awaiting Verification.",
    highlights: ["Before vs After view", "Mandatory resolution note"],
    icon: ClipboardCheck,
    gradient: "from-emerald-400 to-teal-500",
  },
  {
    title: "Workload-Aware Admin Dispatch",
    group: "ADMIN",
    badge: "Smart Routing",
    desc: "Admins view live active ticket counts per technician before assigning tasks and can escalate ticket priority anytime.",
    highlights: ["Active load counter", "Priority override"],
    icon: BarChart3,
    gradient: "from-violet-500 to-indigo-600",
  },
  {
    title: "RBAC Governance & Lock",
    group: "ADMIN",
    badge: "Server Enforced",
    desc: "Strict role and designation controls ensure only Admins can promote technicians, assign roles, or deactivate accounts.",
    highlights: ["Live DB role verification", "Protected SSR routes"],
    icon: Lock,
    gradient: "from-rose-500 to-pink-500",
  },
  {
    title: "Live Ticket Chat Thread",
    group: "TRUST",
    badge: "Real-Time Collaboration",
    desc: "Keep every clarification, schedule update, and technician question attached directly inside the ticket modal.",
    highlights: ["Role-scoped access", "Instant cache invalidation"],
    icon: MessageSquare,
    gradient: "from-cyan-500 to-blue-600",
  },
  {
    title: "Reporter Sign-Off & Rating",
    group: "TRUST",
    badge: "Closed-Loop QA",
    desc: "Reporters verify finished work with 1–5 star feedback or reject with a reason to automatically reopen the ticket.",
    highlights: ["1–5 star service rating", "Instant reopen trigger"],
    icon: ShieldCheck,
    gradient: "from-teal-500 to-emerald-600",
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
    actor: "Student / Teacher",
    pillCls: "bg-sky-50 text-sky-700 border-sky-200",
    detail:
      "A student or teacher submits the campus issue with location metadata, priority, and Before-Repair photos.",
    action: "Logged into immutable TicketHistory with #NUB code.",
  },
  {
    code: "ASSIGNED",
    label: "2. Assigned",
    actor: "System Admin",
    pillCls: "bg-indigo-50 text-indigo-700 border-indigo-200",
    detail:
      "An Admin reviews campus workload counts, adjusts priority if needed, and dispatches the ticket to an active Staff technician.",
    action: "Appears immediately in the technician's Assigned Queue.",
  },
  {
    code: "IN_PROGRESS",
    label: "3. In Progress",
    actor: "Maintenance Staff",
    pillCls: "bg-amber-50 text-amber-700 border-amber-200",
    detail:
      "The technician clicks Quick Start or Start Work in Staff Workbench to signal active on-site inspection and repair.",
    action: "Reporter sees live In Progress status and can chat with staff.",
  },
  {
    code: "RESOLVED",
    label: "4. Resolved",
    actor: "Maintenance Staff",
    pillCls: "bg-teal-50 text-teal-700 border-teal-200",
    detail:
      "Technician writes a repair summary, attaches After-Repair evidence photos, and submits for reporter verification.",
    action: "Reporter receives verify / reopen controls.",
  },
  {
    code: "CLOSED",
    label: "5. Closed (or Reopened)",
    actor: "Original Reporter",
    pillCls: "bg-emerald-50 text-emerald-700 border-emerald-200",
    detail:
      "Reporter approves the fix and leaves a 1–5 star rating, or rejects with a clear reason to return the ticket as REOPENED.",
    action: "Complete audit history preserved for analytics.",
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
          <div className="bg-white/95 rounded-[2rem] border border-slate-200/80 shadow-[0_40px_90px_-30px_rgba(15,23,42,.25)] p-6 md:p-10 backdrop-blur space-y-8">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-6">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-indigo-600">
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
                          ? "btn-primary text-white border-transparent shadow-md"
                          : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-indigo-50 hover:text-indigo-600"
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
                  className="feature-card rounded-2xl border border-slate-100 bg-gradient-to-b from-white to-slate-50 p-6 flex flex-col justify-between gap-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-5">
                      <div
                        className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${feat.gradient} text-white flex items-center justify-center shadow-lg`}
                      >
                        <feat.icon size={20} />
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-indigo-50 text-indigo-600 border border-indigo-100">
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
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-indigo-50 text-indigo-600 border border-indigo-100 mb-3">
            <GitBranch size={13} />
            Interactive Lifecycle
          </span>
          <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
            Follow a ticket from{" "}
            <span className="text-gradient-dark">report to sign-off</span>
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
                        ? "btn-primary text-white border-transparent shadow-md"
                        : "bg-slate-50 border-slate-200 text-slate-700 hover:border-indigo-300 hover:text-indigo-600"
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

            <div className="md:col-span-5 rounded-2xl bg-gradient-to-br from-indigo-600 via-blue-600 to-cyan-600 text-white p-5 space-y-3 relative overflow-hidden shadow-lg shadow-indigo-500/20">
              <div className="absolute -right-8 -top-8 w-28 h-28 rounded-full bg-cyan-300/30 blur-2xl pointer-events-none" />
              <div className="flex items-center gap-2 text-xs font-extrabold text-cyan-100 uppercase tracking-wider">
                <Sparkles size={13} />
                System Side-Effect
              </div>
              <p className="text-xs sm:text-sm text-indigo-50 leading-relaxed">
                {activeStage.action}
              </p>
              <div className="pt-2 border-t border-white/20 flex items-center gap-2 text-[11px] text-indigo-100 font-semibold">
                <RotateCcw size={12} className="text-cyan-200" />
                <span>Rejection at step 4 transitions safely to REOPENED</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
