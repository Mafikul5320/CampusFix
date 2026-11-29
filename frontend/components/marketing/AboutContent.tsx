"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  Eye,
  GraduationCap,
  Layers,
  ShieldCheck,
  Sparkles,
  Timer,
  UserCog,
  Wrench,
} from "lucide-react";
import ScrollReveal from "@/components/home/ScrollReveal";

type RoleKey = "USER" | "STAFF" | "ADMIN";

interface RoleProfile {
  key: RoleKey;
  title: string;
  subtitle: string;
  badge: string;
  icon: typeof GraduationCap;
  accent: string;
  summary: string;
  capabilities: string[];
  routePreview: string;
}

const ROLE_PROFILES: RoleProfile[] = [
  {
    key: "USER",
    title: "Students & Teachers",
    subtitle: "Campus Reporters",
    badge: "USER Scope",
    icon: GraduationCap,
    accent: "from-indigo-500 to-blue-500",
    summary:
      "Report broken lab equipment, AC faults, Wi-Fi dead zones, or classroom issues with photos and exact room coordinates in under two minutes.",
    capabilities: [
      "Submit multi-photo tickets with Building, Floor & Room precision",
      "Track live progress from Open to Assigned, In Progress, and Resolved",
      "Chat directly with the assigned maintenance technician on the ticket thread",
      "Approve completed fixes with 1–5 star ratings or reopen if still broken",
    ],
    routePreview: "/dashboard · My Tickets & Live Reporter Portal",
  },
  {
    key: "STAFF",
    title: "Maintenance Staff",
    subtitle: "Field Technicians",
    badge: "STAFF Scope",
    icon: Wrench,
    accent: "from-cyan-500 to-teal-500",
    summary:
      "Dedicated split workflow separating triage from execution so campus technicians always know which urgent repair comes next.",
    capabilities: [
      "Triage tasks by urgency, category, and reopen notes in Assigned Queue",
      "Execute repairs step-by-step inside Staff Workbench with quick templates",
      "Inspect reporter Before-Repair photos and contact info right in the workspace",
      "Upload After-Repair evidence photos before requesting reporter verification",
    ],
    routePreview: "/dashboard (Workbench) + /dashboard/assigned-queue",
  },
  {
    key: "ADMIN",
    title: "System Administrators",
    subtitle: "Campus Operations",
    badge: "ADMIN Scope",
    icon: UserCog,
    accent: "from-violet-500 to-indigo-600",
    summary:
      "Full campus-wide visibility to balance technician workloads, override ticket priorities, track bottlenecks, and govern RBAC access.",
    capabilities: [
      "Live analytics across Open, Active, Resolved, Category & Priority metrics",
      "Smart staff dispatch showing real-time active ticket loads per technician",
      "Govern user roles (USER / STAFF / ADMIN), designations & account status",
      "Create and dispatch high-priority campus tickets on behalf of departments",
    ],
    routePreview: "/dashboard · System Overview, Dispatch & RBAC Control",
  },
];

const CORE_PILLARS = [
  {
    icon: Eye,
    title: "Radical Transparency",
    desc: "Every issue receives a permanent #NUB ticket code and an immutable timeline — nothing gets buried in verbal requests or emails.",
    gradient: "from-indigo-500 to-blue-500",
  },
  {
    icon: ShieldCheck,
    title: "Strict Accountability",
    desc: "Repairs aren't truly finished until the staff uploads proof and the student or teacher verifies the fix.",
    gradient: "from-cyan-500 to-teal-500",
  },
  {
    icon: Clock,
    title: "Measurable Speed",
    desc: "Priority tiers and workload-aware dispatching route Critical lab and electrical emergencies to available staff fast.",
    gradient: "from-amber-400 to-orange-500",
  },
];

const SLA_TIERS = [
  {
    tier: "Critical",
    window: "2 Hours Target",
    examples: "Power outages, water leaks, lab safety hazards",
    cls: "bg-rose-50 border-rose-200 text-rose-700",
  },
  {
    tier: "High",
    window: "6 Hours Target",
    examples: "Classroom projector failures, Wi-Fi blackouts, AC faults",
    cls: "bg-orange-50 border-orange-200 text-orange-700",
  },
  {
    tier: "Medium",
    window: "24 Hours Target",
    examples: "Broken desks, lighting flickering, plumbing minor leaks",
    cls: "bg-amber-50 border-amber-200 text-amber-700",
  },
  {
    tier: "Low",
    window: "48 Hours Target",
    examples: "Routine touch-ups, signage, general campus upkeep",
    cls: "bg-slate-50 border-slate-200 text-slate-700",
  },
];

export default function AboutContent() {
  const [selectedRole, setSelectedRole] = useState<RoleKey>("USER");
  const activeRole =
    ROLE_PROFILES.find((r) => r.key === selectedRole) ?? ROLE_PROFILES[0];

  return (
    <div className="bg-slate-50">
      {/* Overlapping Mission Card */}
      <section className="relative z-20 -mt-24 px-4 md:px-8 max-w-7xl mx-auto">
        <ScrollReveal>
          <div className="bg-white/95 rounded-[2rem] border border-slate-200/80 shadow-[0_40px_90px_-30px_rgba(15,23,42,.25)] p-7 md:p-12 backdrop-blur">
            <div className="grid lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-6 space-y-5">
                <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-indigo-50 text-indigo-600 border border-indigo-100">
                  <Sparkles size={13} />
                  Why CampusFix Exists
                </span>
                <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
                  From scattered complaints to a{" "}
                  <span className="text-gradient-dark">closed-loop campus</span>.
                </h2>
                <p className="text-slate-600 text-sm md:text-base leading-relaxed">
                  Universities run across dozens of classrooms, computer labs,
                  lecture halls, and administrative blocks. When an AC stops
                  cooling, a router drops, or a smart-board fails before class,
                  informal phone calls leave students and faculty guessing.
                </p>
                <p className="text-slate-600 text-sm md:text-base leading-relaxed">
                  CampusFix replaces guesswork with a unified digital ticket
                  lifecycle: instant photo reporting, admin workload dispatch,
                  guided staff repair workbenches, and reporter-verified closure.
                </p>

                <div className="flex flex-wrap gap-3 pt-2">
                  <Link
                    href="/features"
                    className="btn-primary px-6 py-3 rounded-full text-xs sm:text-sm font-extrabold text-white inline-flex items-center gap-2"
                  >
                    <span>Explore Platform Features</span>
                    <ArrowRight size={15} />
                  </Link>
                  <Link
                    href="/contact"
                    className="px-6 py-3 rounded-full border border-slate-200 bg-slate-50 hover:bg-indigo-50 text-slate-700 hover:text-indigo-600 text-xs sm:text-sm font-extrabold transition"
                  >
                    Contact Campus Desk
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-6 grid gap-4">
                {CORE_PILLARS.map((pillar) => (
                  <div
                    key={pillar.title}
                    className="feature-card rounded-2xl border border-slate-100 bg-gradient-to-br from-white to-slate-50/80 p-5 flex items-start gap-4"
                  >
                    <div
                      className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${pillar.gradient} text-white flex items-center justify-center shrink-0 shadow-md`}
                    >
                      <pillar.icon size={20} />
                    </div>
                    <div>
                      <h3 className="text-base font-extrabold text-slate-900">
                        {pillar.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-500 mt-1 leading-relaxed">
                        {pillar.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* Interactive Role Ecosystem */}
      <section className="py-20 md:py-24 px-4 md:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-indigo-50 text-indigo-600 border border-indigo-100 mb-3">
            <Layers size={13} />
            Built for Every Role
          </span>
          <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
            One platform, three tailored{" "}
            <span className="text-gradient-dark">workspaces</span>
          </h2>
          <p className="text-slate-500 text-sm md:text-base mt-3">
            Switch between roles below to see how CampusFix scopes permissions
            and tools to every member of the university.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-3 mb-8">
          {ROLE_PROFILES.map((role) => {
            const active = role.key === selectedRole;
            return (
              <button
                key={role.key}
                type="button"
                onClick={() => setSelectedRole(role.key)}
                className={`inline-flex items-center gap-2.5 px-5 py-3 rounded-full text-xs sm:text-sm font-extrabold border transition cursor-pointer ${
                  active
                    ? "btn-primary text-white border-transparent shadow-lg"
                    : "bg-white border-slate-200 text-slate-700 hover:border-indigo-300 hover:text-indigo-600"
                }`}
              >
                <role.icon size={16} />
                <span>{role.title}</span>
              </button>
            );
          })}
        </div>

        <div className="vis-card p-7 md:p-10">
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-4">
              <div className="flex items-center gap-3">
                <div
                  className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${activeRole.accent} text-white flex items-center justify-center shadow-lg`}
                >
                  <activeRole.icon size={24} />
                </div>
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-600">
                    {activeRole.badge} · {activeRole.subtitle}
                  </span>
                  <h3 className="text-2xl font-extrabold text-slate-900">
                    {activeRole.title}
                  </h3>
                </div>
              </div>

              <p className="text-sm text-slate-600 leading-relaxed">
                {activeRole.summary}
              </p>

              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold">
                <Building2 size={14} className="text-indigo-500" />
                <span>{activeRole.routePreview}</span>
              </div>
            </div>

            <div className="lg:col-span-7 grid sm:grid-cols-2 gap-3.5">
              {activeRole.capabilities.map((item) => (
                <div
                  key={item}
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-start gap-3"
                >
                  <CheckCircle2
                    size={17}
                    className="text-emerald-500 shrink-0 mt-0.5"
                  />
                  <span className="text-xs sm:text-sm font-semibold text-slate-700 leading-snug">
                    {item}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SLA & Campus Standards */}
      <section className="pb-20 px-4 md:px-8 max-w-7xl mx-auto">
        <div className="rounded-[2rem] bg-gradient-to-br from-indigo-600 via-blue-600 to-cyan-600 text-white p-8 md:p-12 relative overflow-hidden shadow-[0_35px_80px_-30px_rgba(79,70,229,0.45)]">
          <div className="grid-pattern absolute inset-0 opacity-50 pointer-events-none" />
          <div className="absolute -right-20 -top-20 w-72 h-72 rounded-full bg-cyan-300/30 blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-cyan-200 mb-2">
                <Timer size={14} />
                Service Level Commitments
              </span>
              <h2 className="text-2xl md:text-4xl font-extrabold tracking-tight">
                Priority tiers that keep{" "}
                <span className="text-cyan-200">classes running</span>
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-indigo-50/90 max-w-md">
              Every ticket carries a priority classification so emergency lab and
              infrastructure faults never wait behind minor requests.
            </p>
          </div>

          <div className="relative z-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {SLA_TIERS.map((s) => (
              <div
                key={s.tier}
                className="bg-white/15 backdrop-blur-md border border-white/25 rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border ${s.cls}`}
                  >
                    {s.tier}
                  </span>
                  <span className="text-xs font-extrabold text-cyan-100">
                    {s.window}
                  </span>
                </div>
                <p className="text-xs text-indigo-50/95 leading-relaxed">
                  {s.examples}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
