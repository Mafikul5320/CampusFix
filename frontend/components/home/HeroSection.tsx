import Link from "next/link";
import {
  ArrowRight,
  CirclePlay,
  CircleCheck,
  MapPin,
  Check,
  Wrench,
  Flag,
  Headset,
  Bell,
} from "lucide-react";
import ScrollReveal from "@/components/home/ScrollReveal";

interface TrackerStep {
  icon: React.ReactNode;
  bgClass: string;
  label: string;
  sub: string;
  active: boolean;
  pulse?: boolean;
}

const TRACKER_STEPS: TrackerStep[] = [
  {
    icon: <Check size={13} />,
    bgClass: "bg-emerald-500 text-white",
    label: "Reported",
    sub: "Photo & location attached",
    active: true,
  },
  {
    icon: <Check size={13} />,
    bgClass: "bg-emerald-500 text-white",
    label: "Assigned to maintenance",
    sub: "Staff notified",
    active: true,
  },
  {
    icon: <Wrench size={13} />,
    bgClass: "bg-amber-400 text-ink",
    label: "Work in progress",
    sub: "Technician on site",
    active: true,
    pulse: true,
  },
  {
    icon: <Flag size={13} />,
    bgClass: "border border-white/30 text-white/60",
    label: "Resolved",
    sub: "Waiting",
    active: false,
  },
];

const TRUST_ITEMS = ["Free for students", "Real-time status", "Direct staff chat"];

export default function HeroSection() {
  return (
    <header id="home" className="relative isolate min-h-screen overflow-hidden bg-ink flex items-center">
      {/* Background layers */}
      <div className="hero-bg absolute inset-0 -z-40" />
      <div className="hero-overlay absolute inset-0 -z-30" />
      <div className="grid-pattern absolute inset-0 -z-20" />
      <div className="noise absolute inset-0 -z-10 pointer-events-none" />

      {/* Ambient glows */}
      <div className="absolute -top-24 -right-24 w-[28rem] h-[28rem] rounded-full bg-indigo-500/30 blur-[120px] -z-20" />
      <div className="absolute bottom-0 -left-24 w-[24rem] h-[24rem] rounded-full bg-cyan-500/20 blur-[120px] -z-20" />

      <div className="w-10/12 mx-auto px-5 md:px-8 pt-32 pb-44 grid lg:grid-cols-2 gap-14 items-center">
        {/* Left column */}
        <ScrollReveal>
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-xs font-semibold text-white/90 mb-7">
            <span className="relative flex w-2 h-2">
              <span className="ping-soft absolute inline-flex w-full h-full rounded-full bg-emerald-400" />
              <span className="relative inline-flex w-2 h-2 rounded-full bg-emerald-400" />
            </span>
            Smart campus issue reporting
          </div>

          <h1 className="text-5xl md:text-6xl xl:text-7xl font-extrabold text-white leading-[1.05] tracking-tight mb-6">
            A Better Campus{" "}
            <br className="hidden md:block" />
            For <span className="text-gradient">Everyone</span>
          </h1>

          <p className="text-base md:text-lg text-slate-300 leading-relaxed mb-10 max-w-xl">
            Report campus problems, track progress, and help us keep our university clean, safe and well-maintained.
          </p>

          <div className="flex flex-col sm:flex-row gap-4">
            <Link
              href="/dashboard/tickets/new"
              className="btn-primary group px-8 py-4 text-white font-bold rounded-full inline-flex items-center justify-center gap-3"
            >
              Report a Problem
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </Link>
            <a
              href="#about"
              className="glass px-8 py-4 text-white font-bold rounded-full inline-flex items-center justify-center gap-3 hover:bg-white/20 transition"
            >
              <CirclePlay size={16} />
              Learn More
            </a>
          </div>

          {/* Trust checkmarks */}
          <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-sm text-slate-300/90 font-medium">
            {TRUST_ITEMS.map((text) => (
              <span key={text} className="inline-flex items-center gap-2">
                <CircleCheck size={15} className="text-emerald-400" />
                {text}
              </span>
            ))}
          </div>
        </ScrollReveal>

        {/* Right column – floating UI preview */}
        <ScrollReveal className="relative hidden sm:block" delay=".15s">
          {/* Main tracker card */}
          <div className="glass float-a rounded-3xl p-6 md:p-7 max-w-md ml-auto">
            <div className="flex items-start justify-between mb-5">
              <div>
                <p className="text-[11px] font-bold tracking-widest text-indigo-200/80 uppercase">
                  Issue #NUB-1042
                </p>
                <h3 className="text-white text-lg font-bold mt-1">Broken light in corridor</h3>
                <p className="text-slate-300 text-sm mt-0.5 flex items-center gap-1.5">
                  <MapPin size={13} className="text-orange-300 shrink-0" />
                  Library · 2nd floor
                </p>
              </div>
              <span className="px-3 py-1 text-xs font-bold rounded-full bg-amber-400/15 text-amber-300 border border-amber-300/30">
                In Progress
              </span>
            </div>

            <ol className="space-y-4">
              {TRACKER_STEPS.map((step) => (
                <li key={step.label} className={`flex items-center gap-4 ${!step.active ? "opacity-60" : ""}`}>
                  <span className={`relative w-8 h-8 rounded-full flex items-center justify-center text-xs shrink-0 ${step.bgClass}`}>
                    {step.pulse && <span className="ping-soft absolute inset-0 rounded-full bg-amber-400" />}
                    <span className="relative">{step.icon}</span>
                  </span>
                  <div>
                    <p className="text-white text-sm font-semibold">{step.label}</p>
                    <p className="text-slate-400 text-xs">{step.sub}</p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="mt-6 h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div className="h-full w-[66%] rounded-full bg-gradient-to-r from-indigo-400 via-blue-400 to-cyan-300" />
            </div>
          </div>

          {/* Floating chat bubble */}
          <div className="glass float-b absolute -bottom-10 -left-2 md:-left-10 rounded-2xl p-4 w-60">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-400 to-cyan-400 flex items-center justify-center text-white shrink-0">
                <Headset size={15} />
              </div>
              <div>
                <p className="text-white text-xs font-bold">Maintenance Team</p>
                <p className="text-slate-300 text-xs">We&apos;ll be done by 4 PM today.</p>
              </div>
            </div>
          </div>

          {/* Status updated chip */}
          <div className="glass float-b absolute -top-6 -right-2 md:-right-6 rounded-2xl px-4 py-3 flex items-center gap-3">
            <span className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center">
              <Bell size={15} />
            </span>
            <div>
              <p className="text-white text-xs font-bold">Status updated</p>
              <p className="text-slate-300 text-[11px]">Just now</p>
            </div>
          </div>
        </ScrollReveal>
      </div>

      {/* Scroll cue */}
      <a
        href="#features"
        className="hidden md:flex absolute bottom-36 left-1/2 -translate-x-1/2 flex-col items-center gap-2 text-white/50 hover:text-white/90 transition text-[11px] tracking-[.25em] uppercase"
        aria-label="Scroll to features"
      >
        Scroll
        <span className="w-5 h-8 rounded-full border border-white/30 flex justify-center pt-1.5">
          <span className="w-1 h-1.5 rounded-full bg-white/70 float-a" />
        </span>
      </a>

      {/* Bottom fade */}
      <div className="absolute bottom-0 inset-x-0 h-40 bg-gradient-to-t from-ink to-transparent -z-10" />
    </header>
  );
}
