import Link from "next/link";
import { ArrowRight, CircleCheck, Search } from "lucide-react";
import ScrollReveal from "@/components/home/ScrollReveal";

const TRUST_ITEMS = [
  "Free for students",
  "Real-time status",
  "Direct staff chat",
];

export default function HeroSection() {
  return (
    <header
      id="home"
      className="relative isolate min-h-[92vh] overflow-hidden bg-[#0B1736] flex items-center"
    >
      {/* Full-Bleed Campus Photo + Balanced Architectural Scrim */}
      <div className="hero-bg absolute inset-0 -z-40" />
      <div className="hero-overlay absolute inset-0 -z-30" />
      <div className="grid-pattern absolute inset-0 -z-20 opacity-25" />

      {/* Subtle Edge Glows */}
      <div className="pointer-events-none absolute -top-24 -right-24 w-[28rem] h-[28rem] rounded-full bg-indigo-500/20 blur-[120px] -z-20" />
      <div className="pointer-events-none absolute bottom-12 -left-24 w-[24rem] h-[24rem] rounded-full bg-cyan-500/15 blur-[120px] -z-20" />

      {/* Aligned with Navbar's w-10/12 container */}
      <div className="w-10/12 mx-auto px-5 md:px-8 pt-32 pb-48 md:pt-36 md:pb-56">
        <ScrollReveal className="max-w-2xl">
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/12 backdrop-blur-md border border-white/25 text-xs font-semibold text-white/95 mb-7 shadow-sm">
            <span className="relative flex w-2 h-2">
              <span className="ping-soft absolute inline-flex w-full h-full rounded-full bg-emerald-400" />
              <span className="relative inline-flex w-2 h-2 rounded-full bg-emerald-400" />
            </span>
            <span>Smart campus issue reporting</span>
          </div>

          <h1 className="text-5xl md:text-6xl xl:text-[4.25rem] font-extrabold text-white leading-[1.06] tracking-tight mb-6 drop-shadow-[0_6px_28px_rgba(7,15,38,0.45)]">
            A Better Campus
            <br />
            For <span className="text-gradient">Everyone</span>
          </h1>

          <p className="text-base md:text-lg text-slate-100/90 leading-relaxed mb-9 max-w-xl drop-shadow-[0_2px_10px_rgba(7,15,38,0.35)]">
            Report campus problems, track real-time repair updates, and help keep
            our university clean, safe, and well-maintained.
          </p>

          <div className="flex flex-col sm:flex-row gap-4">
            <Link
              href="/dashboard/tickets/new"
              className="btn-primary group px-8 py-4 text-white font-bold rounded-full inline-flex items-center justify-center gap-3"
            >
              <span>Report a Problem</span>
              <ArrowRight
                size={16}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>

            <Link
              href="/track"
              className="glass px-8 py-4 text-white font-bold rounded-full inline-flex items-center justify-center gap-2.5 hover:bg-white/20 transition"
            >
              <Search size={16} className="text-cyan-300" />
              <span>Track Ticket</span>
            </Link>
          </div>

          {/* Minimal Trust Checks */}
          <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-sm text-white/90 font-medium">
            {TRUST_ITEMS.map((text) => (
              <span key={text} className="inline-flex items-center gap-2">
                <CircleCheck size={15} className="text-emerald-400 shrink-0" />
                <span>{text}</span>
              </span>
            ))}
          </div>
        </ScrollReveal>
      </div>

      {/* Smooth Deep-Sapphire Horizon Fade Behind Overlapping FeaturesStrip Card */}
      <div className="pointer-events-none absolute bottom-0 inset-x-0 h-32 bg-gradient-to-t from-[#070F26]/85 via-[#070F26]/35 to-transparent -z-10" />
    </header>
  );
}
