"use client";

import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  Leaf,
  MessageSquare,
  Plus,
  Search,
  Sparkles,
  Star,
  Wrench,
} from "lucide-react";
import ScrollReveal from "@/components/home/ScrollReveal";
import AnimatedCounter from "@/components/ui/motion/AnimatedCounter";
import SpotlightCard from "@/components/ui/motion/SpotlightCard";
import { usePublicStatsQuery } from "@/hooks/useTickets";
import { CATEGORY_LABEL } from "@/lib/validations/ticket.schema";

export default function CampusImpactContent() {
  const { data: stats, isLoading, isError } = usePublicStatsQuery();

  return (
    <div className="bg-[#F7F9FC] pb-20">
      {/* Overlapping Live Campus Metrics */}
      <section className="relative z-20 -mt-24 px-4 md:px-8 max-w-7xl mx-auto space-y-8">
        <ScrollReveal>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            <SpotlightCard className="p-6">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                Issues Reported
              </span>
              <p className="text-3xl md:text-4xl font-extrabold text-slate-900 mt-1 tabular-nums">
                {isLoading ? "–" : <AnimatedCounter value={stats?.totalTickets ?? 0} />}
              </p>
              <span className="text-xs font-bold text-[#1E3A8A] mt-1 inline-block">
                Campus-wide total
              </span>
            </SpotlightCard>

            <SpotlightCard className="p-6">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                Resolution Rate
              </span>
              <p className="text-3xl md:text-4xl font-extrabold text-emerald-700 mt-1 tabular-nums">
                {isLoading ? (
                  "–"
                ) : (
                  <AnimatedCounter value={stats?.resolutionRate ?? 0} suffix="%" />
                )}
              </p>
              <span className="text-xs font-bold text-emerald-700 mt-1 inline-block">
                {stats?.resolvedCount ?? 0} fixes completed
              </span>
            </SpotlightCard>

            <SpotlightCard className="p-6">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                Active Repairs
              </span>
              <p className="text-3xl md:text-4xl font-extrabold text-amber-600 mt-1 tabular-nums">
                {isLoading ? "–" : <AnimatedCounter value={stats?.activeCount ?? 0} />}
              </p>
              <span className="text-xs font-bold text-amber-700 mt-1 inline-block">
                {stats?.openCount ?? 0} awaiting dispatch
              </span>
            </SpotlightCard>

            <SpotlightCard className="p-6">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                Service Rating
              </span>
              <p className="text-3xl md:text-4xl font-extrabold text-[#1E3A8A] mt-1 tabular-nums inline-flex items-center gap-1.5">
                {isLoading ? (
                  "–"
                ) : (
                  <AnimatedCounter
                    value={
                      stats?.averageRating !== null && stats?.averageRating !== undefined
                        ? stats.averageRating
                        : 5.0
                    }
                    decimals={1}
                  />
                )}
                <Star size={22} className="fill-[#C8A24E] text-[#C8A24E]" />
              </p>
              <span className="text-xs font-bold text-slate-500 mt-1 block">
                {stats?.avgResolutionHours !== null &&
                  stats?.avgResolutionHours !== undefined
                  ? `Avg turnaround ${stats.avgResolutionHours}h`
                  : `${stats?.ratedCount ?? 0} verified ratings`}
              </span>
            </SpotlightCard>
          </div>
        </ScrollReveal>

        {isError ? (
          <div className="bg-white rounded-3xl border border-rose-200 p-8 text-center">
            <p className="font-bold text-rose-700">
              Unable to load live campus metrics right now.
            </p>
            <p className="text-sm text-slate-500 mt-1">
              Please refresh in a moment or verify backend connectivity.
            </p>
          </div>
        ) : (
          <div className="grid lg:grid-cols-12 gap-6 items-start">
            {/* Building Breakdown */}
            <div className="lg:col-span-7 bg-white/95 rounded-[2rem] border border-slate-200/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_12px_28px_-12px_rgba(30,58,138,0.09)] p-6 md:p-8 space-y-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#1E3A8A]">
                    Campus Breakdown
                  </span>
                  <h2 className="text-xl md:text-2xl font-extrabold text-slate-900 mt-0.5">
                    Issues by Building
                  </h2>
                </div>
                <Building2 size={20} className="text-[#1E3A8A]" />
              </div>

              {isLoading ? (
                <div className="space-y-4 animate-pulse">
                  {[0, 1, 2, 3].map((i) => (
                    <div key={i} className="h-10 rounded-xl bg-slate-100" />
                  ))}
                </div>
              ) : (stats?.buildingStats ?? []).length === 0 ? (
                <p className="text-sm text-slate-400 py-6 text-center">
                  No building records available yet.
                </p>
              ) : (
                <div className="space-y-4">
                  {(stats?.buildingStats ?? []).map((b) => {
                    const max = Math.max(
                      1,
                      ...(stats?.buildingStats ?? []).map((x) => x.total)
                    );
                    const pct = Math.max(12, Math.round((b.total / max) * 100));
                    return (
                      <div key={b.building} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-bold">
                          <span className="text-slate-800">{b.building}</span>
                          <span className="text-slate-500 tabular-nums">
                            {b.resolved}/{b.total} resolved
                          </span>
                        </div>
                        <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#1E40AF] to-[#C8A24E] transition-all duration-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Category Snapshot + Action Card */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white/95 rounded-[2rem] border border-slate-200/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_12px_28px_-12px_rgba(30,58,138,0.09)] p-6 md:p-7 space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">
                      Issue Categories
                    </span>
                    <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">
                      Top Reported Areas
                    </h3>
                  </div>
                  <Wrench size={18} className="text-emerald-600" />
                </div>

                {isLoading ? (
                  <div className="grid grid-cols-2 gap-2.5 animate-pulse">
                    {[0, 1, 2, 3].map((i) => (
                      <div key={i} className="h-12 rounded-xl bg-slate-100" />
                    ))}
                  </div>
                ) : (stats?.categoryStats ?? []).length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-4">
                    No category statistics recorded yet.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 gap-2.5">
                    {(stats?.categoryStats ?? []).slice(0, 6).map((c) => (
                      <div
                        key={c.category}
                        className="p-3 rounded-2xl bg-[#F7F9FC] border border-slate-200/70 flex items-center justify-between"
                      >
                        <span className="text-xs font-bold text-slate-700 truncate pr-2">
                          {CATEGORY_LABEL[c.category] || c.category}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-white border border-slate-200 text-[#1E3A8A] tabular-nums">
                          {c.count}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-[2rem] bg-gradient-to-br from-[#1E40AF] via-[#1E3A8A] to-[#172554] border border-[#D4AF37]/40 text-white p-6 space-y-4 shadow-[0_18px_42px_-18px_rgba(30,58,138,0.4)]">
                <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#F3DC9B]">
                  <Leaf size={14} />
                  Make Campus Smarter
                </div>
                <h3 className="text-xl font-extrabold leading-snug">
                  Spot a campus issue? Help keep your university clean &amp; safe.
                </h3>
                <div className="grid gap-2.5 pt-1">
                  <Link
                    href="/dashboard/tickets/new"
                    className="bg-white text-[#1E3A8A] hover:bg-slate-50 px-4 py-2.5 rounded-xl text-xs font-extrabold inline-flex items-center justify-between transition active:scale-[0.99]"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Plus size={14} />
                      Report an Issue
                    </span>
                    <ArrowRight size={13} />
                  </Link>
                  <Link
                    href="/track"
                    className="bg-white/12 hover:bg-white/20 border border-white/20 text-white px-4 py-2.5 rounded-xl text-xs font-extrabold inline-flex items-center justify-between transition"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Search size={14} />
                      Track by Ticket ID
                    </span>
                    <ArrowRight size={13} />
                  </Link>
                  <Link
                    href="/features"
                    className="bg-white/12 hover:bg-white/20 border border-white/20 text-white px-4 py-2.5 rounded-xl text-xs font-extrabold inline-flex items-center justify-between transition"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Sparkles size={14} className="text-[#F3DC9B]" />
                      Explore All Features
                    </span>
                    <ArrowRight size={13} />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Impact Pillars Strip */}
        <div className="grid sm:grid-cols-3 gap-4">
          {[
            {
              icon: CheckCircle2,
              title: "Reporter Sign-Off Required",
              text: "Staff resolutions await student confirmation before final ticket closure.",
            },
            {
              icon: Clock,
              title: "Priority Turnaround Goals",
              text: "Critical emergencies follow a 2-hour response goal with live queue sorting.",
            },
            {
              icon: MessageSquare,
              title: "Transparent Audit Trail",
              text: "Every status change, comment, and photo stays recorded in the ticket timeline.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="bg-white/95 rounded-2xl border border-slate-200/85 p-5 flex items-start gap-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
            >
              <div className="w-10 h-10 rounded-xl bg-blue-50/85 border border-blue-100 text-[#1E3A8A] flex items-center justify-center shrink-0">
                <item.icon size={18} strokeWidth={1.75} />
              </div>
              <div>
                <h4 className="text-sm font-extrabold text-slate-900">
                  {item.title}
                </h4>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  {item.text}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
