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
import { usePublicStatsQuery } from "@/hooks/useTickets";
import { CATEGORY_LABEL } from "@/lib/validations/ticket.schema";

export default function CampusImpactContent() {
  const { data: stats, isLoading, isError } = usePublicStatsQuery();

  return (
    <div className="bg-slate-50 pb-20">
      {/* Overlapping Live Campus Metrics */}
      <section className="relative z-20 -mt-24 px-4 md:px-8 max-w-7xl mx-auto space-y-8">
        <ScrollReveal>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            <div className="bg-white/95 rounded-3xl border border-slate-200/80 shadow-[0_30px_70px_-30px_rgba(15,23,42,.25)] p-6">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                Issues Reported
              </span>
              <p className="text-3xl md:text-4xl font-extrabold text-slate-900 mt-1 tabular-nums">
                {isLoading ? "–" : stats?.totalTickets ?? 0}
              </p>
              <span className="text-xs font-bold text-indigo-600 mt-1 inline-block">
                Campus-wide total
              </span>
            </div>

            <div className="bg-white/95 rounded-3xl border border-slate-200/80 shadow-[0_30px_70px_-30px_rgba(15,23,42,.25)] p-6">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                Resolution Rate
              </span>
              <p className="text-3xl md:text-4xl font-extrabold text-emerald-600 mt-1 tabular-nums">
                {isLoading ? "–" : `${stats?.resolutionRate ?? 0}%`}
              </p>
              <span className="text-xs font-bold text-emerald-700 mt-1 inline-block">
                {stats?.resolvedCount ?? 0} fixes completed
              </span>
            </div>

            <div className="bg-white/95 rounded-3xl border border-slate-200/80 shadow-[0_30px_70px_-30px_rgba(15,23,42,.25)] p-6">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                Active Repairs
              </span>
              <p className="text-3xl md:text-4xl font-extrabold text-amber-600 mt-1 tabular-nums">
                {isLoading ? "–" : stats?.activeCount ?? 0}
              </p>
              <span className="text-xs font-bold text-amber-700 mt-1 inline-block">
                {stats?.openCount ?? 0} awaiting dispatch
              </span>
            </div>

            <div className="bg-white/95 rounded-3xl border border-slate-200/80 shadow-[0_30px_70px_-30px_rgba(15,23,42,.25)] p-6">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                Service Rating
              </span>
              <p className="text-3xl md:text-4xl font-extrabold text-indigo-600 mt-1 tabular-nums inline-flex items-center gap-1.5">
                {isLoading
                  ? "–"
                  : stats?.averageRating !== null && stats?.averageRating !== undefined
                    ? stats.averageRating
                    : "5.0"}
                <Star size={22} className="fill-amber-400 text-amber-400" />
              </p>
              <span className="text-xs font-bold text-slate-500 mt-1 block">
                {stats?.avgResolutionHours !== null &&
                stats?.avgResolutionHours !== undefined
                  ? `Avg turnaround ${stats.avgResolutionHours}h`
                  : `${stats?.ratedCount ?? 0} verified ratings`}
              </span>
            </div>
          </div>
        </ScrollReveal>

        {isError ? (
          <div className="dash-card p-8 text-center text-sm font-semibold text-rose-600">
            Unable to load live campus impact metrics right now.
          </div>
        ) : (
          <div className="grid lg:grid-cols-12 gap-6 items-start">
            {/* Left 7 Cols: Building-by-Building Resolution Leaderboard */}
            <div className="lg:col-span-7 dash-card p-6 md:p-8 space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-600">
                    Live Building Observatory
                  </span>
                  <h2 className="text-xl font-extrabold text-slate-900 mt-0.5">
                    Campus Resolution by Building
                  </h2>
                </div>
                <Building2 size={20} className="text-indigo-500" />
              </div>

              {isLoading ? (
                <div className="space-y-4 animate-pulse">
                  {[0, 1, 2, 3].map((i) => (
                    <div key={i} className="h-12 rounded-xl bg-slate-100" />
                  ))}
                </div>
              ) : (stats?.buildingStats ?? []).length === 0 ? (
                <p className="text-xs text-slate-400 py-8 text-center">
                  No building reports logged yet.
                </p>
              ) : (
                <div className="space-y-4">
                  {(stats?.buildingStats ?? []).map((b) => {
                    const pct =
                      b.total > 0 ? Math.round((b.resolved / b.total) * 100) : 0;
                    return (
                      <div key={b.building} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-bold">
                          <span className="text-slate-900">{b.building}</span>
                          <span className="text-slate-500 tabular-nums">
                            {b.resolved}/{b.total} resolved ({pct}%)
                          </span>
                        </div>
                        <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-blue-500 to-emerald-500 transition-all duration-500"
                            style={{ width: `${Math.max(pct, 6)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right 5 Cols: Category Breakdown & Direct Action Hub */}
            <div className="lg:col-span-5 space-y-6">
              <div className="dash-card p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-extrabold text-slate-900">
                    Issues by Category
                  </h3>
                  <Sparkles size={16} className="text-emerald-500" />
                </div>

                {isLoading ? (
                  <div className="space-y-2 animate-pulse">
                    {[0, 1, 2].map((i) => (
                      <div key={i} className="h-10 rounded-xl bg-slate-100" />
                    ))}
                  </div>
                ) : (stats?.categoryStats ?? []).length === 0 ? (
                  <p className="text-xs text-slate-400">No category activity yet.</p>
                ) : (
                  <div className="grid grid-cols-2 gap-2.5">
                    {(stats?.categoryStats ?? []).map((c) => (
                      <div
                        key={c.category}
                        className="p-3 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between"
                      >
                        <span className="text-xs font-bold text-slate-700 truncate pr-2">
                          {CATEGORY_LABEL[c.category] || c.category}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-white border border-slate-200 text-indigo-600 tabular-nums">
                          {c.count}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-[2rem] bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-600 text-white p-6 space-y-4 shadow-xl">
                <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-emerald-100">
                  <Leaf size={14} />
                  Make Campus Smarter
                </div>
                <h3 className="text-xl font-extrabold leading-snug">
                  Spot a campus issue? Help keep your university clean &amp; safe.
                </h3>
                <div className="grid gap-2.5 pt-1">
                  <Link
                    href="/dashboard/tickets/new"
                    className="bg-white text-teal-800 hover:bg-emerald-50 px-4 py-2.5 rounded-xl text-xs font-extrabold inline-flex items-center justify-between transition"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Plus size={14} />
                      Quick Reporting (Report Issue)
                    </span>
                    <ArrowRight size={13} />
                  </Link>
                  <Link
                    href="/track"
                    className="bg-white/15 hover:bg-white/25 border border-white/25 text-white px-4 py-2.5 rounded-xl text-xs font-extrabold inline-flex items-center justify-between transition"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Search size={14} />
                      Track Progress Live
                    </span>
                    <ArrowRight size={13} />
                  </Link>
                  <Link
                    href="/dashboard/chat"
                    className="bg-white/15 hover:bg-white/25 border border-white/25 text-white px-4 py-2.5 rounded-xl text-xs font-extrabold inline-flex items-center justify-between transition"
                  >
                    <span className="inline-flex items-center gap-2">
                      <MessageSquare size={14} />
                      Live Communication with Staff
                    </span>
                    <ArrowRight size={13} />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Sustainability & Operations Standards Strip */}
        <div className="grid sm:grid-cols-3 gap-4">
          {[
            {
              icon: CheckCircle2,
              title: "Verified Closure Only",
              desc: "Fixes require reporter approval so recurring electrical or IT issues never slip through.",
            },
            {
              icon: Clock,
              title: "Faster Turnaround",
              desc: "Direct workload routing gets maintenance staff to the exact building, floor, and room faster.",
            },
            {
              icon: Wrench,
              title: "Preventive Upkeep",
              desc: "Category & building insights show campus leadership where recurring hardware upgrades help most.",
            },
          ].map((item) => (
            <div key={item.title} className="dash-card p-6 space-y-2">
              <item.icon size={20} className="text-emerald-600" />
              <h4 className="text-sm font-extrabold text-slate-900">{item.title}</h4>
              <p className="text-xs text-slate-500 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
