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
    subtitle: "Student & Faculty Portal",
    badge: "Reporter Portal",
    icon: GraduationCap,
    accent: "bg-blue-50/85 border-blue-100/90 text-[#1E3A8A] ring-1 ring-inset ring-white/85",
    summary:
      "Report broken equipment, AC faults, Wi-Fi dead zones, or classroom issues with photos—or apply to become a Campus Support Volunteer.",
    capabilities: [
      "Submit multi-photo issues or use the AI Photo-to-Ticket Assistant",
      "Track live progress from Open and Assigned to Awaiting Verification",
      "Chat directly with the assigned maintenance technician on each ticket",
      "Approve fixes with 1–5 star ratings or reopen if further work is needed",
    ],
    routePreview: "/dashboard · Student & Faculty Portal",
  },
  {
    key: "STAFF",
    title: "Maintenance & Volunteers",
    subtitle: "Maintenance Workbench",
    badge: "Staff Portal",
    icon: Wrench,
    accent: "bg-teal-50/85 border-teal-200/80 text-teal-700 ring-1 ring-inset ring-white/85",
    summary:
      "Dedicated queue and workbench workflows so campus staff and Campus Support Volunteers resolve tasks and earn verified credit-hour certificates.",
    capabilities: [
      "Filter tasks by urgency, category, and reopen notes in Assigned Queue",
      "Execute repairs step-by-step inside Maintenance Workbench with templates",
      "Upload after-repair evidence photos before requesting reporter verification",
      "Claim verifiable Bronze, Silver, and Gold QR certificates from closed tickets",
    ],
    routePreview: "/dashboard (Workbench) + /dashboard/assigned-queue",
  },
  {
    key: "ADMIN",
    title: "Operations Administrators",
    subtitle: "Operations Console",
    badge: "Admin Console",
    icon: UserCog,
    accent: "bg-[#FDF8EC] border-[#EBD8A7] text-[#8A6518] ring-1 ring-inset ring-white/90",
    summary:
      "Full campus-wide visibility to balance technician workloads, set ticket priorities, approve volunteer applications, and manage user accounts.",
    capabilities: [
      "Live analytics across Open, Active, Awaiting Verification & Category metrics",
      "Workload-aware dispatch showing active ticket counts per technician",
      "Review volunteer applications and promote students to Campus Support Volunteer",
      "Manage account roles and active status across campus departments",
    ],
    routePreview: "/dashboard · Operations Console",
  },
];

const CORE_PILLARS = [
  {
    icon: Eye,
    title: "Clear Visibility",
    desc: "Every issue receives a permanent #NUB ticket code and full status history so nothing gets lost in verbal requests.",
    gradient: "bg-blue-50/85 border-blue-100/90 text-[#1E3A8A] ring-1 ring-inset ring-white/85",
  },
  {
    icon: ShieldCheck,
    title: "Verified Closure",
    desc: "Fixes are only closed after staff upload after-repair proof and the reporter confirms the problem is solved.",
    gradient: "bg-teal-50/85 border-teal-200/80 text-teal-700 ring-1 ring-inset ring-white/85",
  },
  {
    icon: Clock,
    title: "Priority Turnaround",
    desc: "Priority tiers and workload-aware dispatching route Critical lab and electrical issues to available staff fast.",
    gradient: "bg-[#FDF8EC] border-[#EBD8A7] text-[#8A6518] ring-1 ring-inset ring-white/90",
  },
];

const RESPONSE_TARGETS = [
  {
    tier: "Critical",
    window: "2 Hours Target",
    examples: "Power outages, water leaks, lab safety hazards",
    cls: "bg-rose-50 border-rose-200 text-rose-700",
  },
  {
    tier: "High",
    window: "8 Hours Target",
    examples: "Classroom projector failures, Wi-Fi outages, AC faults",
    cls: "bg-orange-50 border-orange-200 text-orange-700",
  },
  {
    tier: "Medium",
    window: "24 Hours Target",
    examples: "Broken desks, flickering lights, minor plumbing leaks",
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
          <div className="bg-white/95 rounded-[2rem] border border-slate-200/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_20px_50px_-24px_rgba(30,58,138,0.2)] p-7 md:p-12 backdrop-blur-xl">
            <div className="grid lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-6 space-y-5">
                <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-blue-50 text-[#1E3A8A] border border-blue-100">
                  <Sparkles size={13} />
                  Why CampusFix Exists
                </span>
                <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
                  From scattered complaints to a{" "}
                  <span className="text-[#1E3A8A]">closed-loop campus</span>.
                </h2>
                <p className="text-slate-600 text-sm md:text-base leading-relaxed">
                  Universities run across dozens of classrooms, computer labs,
                  lecture halls, and administrative blocks. When an AC stops
                  cooling, a router drops, or a smart-board fails before class,
                  informal phone calls leave students and faculty guessing.
                </p>
                <p className="text-slate-600 text-sm md:text-base leading-relaxed">
                  CampusFix replaces guesswork with a unified digital workflow:
                  AI photo-assisted intake, admin dispatch, guided repair
                  workbenches, reporter verification, and verifiable volunteer
                  certificates.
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
                    className="btn-secondary px-6 py-3 rounded-full text-xs sm:text-sm font-extrabold"
                  >
                    Contact Campus Desk
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-6 grid gap-4">
                {CORE_PILLARS.map((pillar) => (
                  <div
                    key={pillar.title}
                    className="feature-card rounded-2xl border border-slate-200/85 bg-white p-5 flex items-start gap-4"
                  >
                    <div
                      className={`w-12 h-12 rounded-2xl border ${pillar.gradient} flex items-center justify-center shrink-0 shadow-[0_1px_2px_rgba(15,23,42,0.04)]`}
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
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-blue-50 text-[#1E3A8A] border border-blue-100 mb-3">
            <Layers size={13} />
            Built for Every Role
          </span>
          <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
            One platform, three tailored{" "}
            <span className="text-[#1E3A8A]">workspaces</span>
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
                    : "bg-white border-slate-200 text-slate-700 hover:border-blue-300 hover:text-[#1E3A8A]"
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
                  className={`w-14 h-14 rounded-2xl border ${activeRole.accent} flex items-center justify-center shadow-[0_1px_2px_rgba(15,23,42,0.04)]`}
                >
                  <activeRole.icon size={24} />
                </div>
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#1E3A8A]">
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
                <Building2 size={14} className="text-[#1E3A8A]" />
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

      {/* Target Response Guidelines */}
      <section className="pb-20 px-4 md:px-8 max-w-7xl mx-auto">
        <div className="rounded-[2rem] bg-gradient-to-br from-[#1E40AF] via-[#1E3A8A] to-[#172554] border border-[#D4AF37]/40 text-white p-8 md:p-12 relative overflow-hidden shadow-[0_24px_56px_-22px_rgba(30,58,138,0.45)]">
          <div className="grid-pattern absolute inset-0 opacity-35 pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#F3DC9B] mb-2">
                <Timer size={14} />
                Target Response Guidelines
              </span>
              <h2 className="text-2xl md:text-4xl font-extrabold tracking-tight">
                Priority tiers that keep{" "}
                <span className="text-[#F3DC9B]">classes running</span>
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-200 max-w-md">
              Every ticket carries a priority classification so urgent lab and
              infrastructure faults are handled before routine requests.
            </p>
          </div>

          <div className="relative z-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {RESPONSE_TARGETS.map((s) => (
              <div
                key={s.tier}
                className="bg-white/12 backdrop-blur-md border border-white/20 rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border ${s.cls}`}
                  >
                    {s.tier}
                  </span>
                  <span className="text-xs font-extrabold text-[#F3DC9B]">
                    {s.window}
                  </span>
                </div>
                <p className="text-xs text-slate-200 leading-relaxed">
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
