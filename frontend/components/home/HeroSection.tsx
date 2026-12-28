import Link from "next/link";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  CircleCheck,
  Search,
  Sparkles,
} from "lucide-react";
import ScrollReveal from "@/components/home/ScrollReveal";

const TRUST_ITEMS = [
  "Open to students & faculty",
  "Live ticket tracking",
  "Direct staff chat",
];

export default function HeroSection() {
  return (
    <header
      id="home"
      className="relative isolate min-h-[92vh] overflow-hidden bg-[#172554] flex items-center"
    >
      {/* Full-Bleed Campus Photo + Atmospheric Deep Sapphire Editorial Scrim */}
      <div className="hero-bg absolute inset-0 -z-40" />
      <div className="hero-overlay absolute inset-0 -z-30" />
      <div className="grid-pattern absolute inset-0 -z-20 opacity-20" />

      {/* Aligned with Navbar's w-10/12 container */}
      <div className="w-10/12 mx-auto px-5 md:px-8 pt-32 pb-48 md:pt-36 md:pb-56">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-10">
          <ScrollReveal className="max-w-2xl">
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-[#EBD8A7]/40 text-xs font-semibold text-white mb-7 shadow-sm">
              <Sparkles size={13} className="text-[#F3DC9B]" />
              <span>Campus issue &amp; operations platform</span>
            </div>

            <h1 className="text-5xl md:text-6xl xl:text-[4.25rem] font-extrabold text-white leading-[1.06] tracking-tight mb-6 drop-shadow-[0_6px_28px_rgba(23,37,84,0.45)]">
              A Better Campus
              <br />
              For <span className="text-[#F3DC9B]">Everyone</span>
            </h1>

            <p className="text-base md:text-lg text-slate-100/95 leading-relaxed mb-9 max-w-xl drop-shadow-[0_2px_10px_rgba(23,37,84,0.35)]">
              Report campus issues with photos, follow live repair updates, and
              verify completed fixes before any ticket closes.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                href="/dashboard/tickets/new"
                className="group px-8 py-4 bg-white text-[#1E3A8A] hover:bg-slate-50 font-bold rounded-full inline-flex items-center justify-center gap-3 whitespace-nowrap shadow-[0_6px_24px_rgba(15,23,42,0.2)] transition active:scale-[0.98]"
              >
                <span>Report an Issue</span>
                <ArrowRight
                  size={16}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>

              <Link
                href="/track"
                className="glass px-8 py-4 text-white font-bold rounded-full inline-flex items-center justify-center gap-2.5 hover:bg-white/20 transition whitespace-nowrap active:scale-[0.98]"
              >
                <Search size={16} className="text-[#F3DC9B]" />
                <span>Track by Ticket ID</span>
              </Link>
            </div>

            {/* Minimal Trust Checks */}
            <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-sm text-white/95 font-medium">
              {TRUST_ITEMS.map((text) => (
                <span key={text} className="inline-flex items-center gap-2">
                  <CircleCheck size={15} className="text-emerald-300 shrink-0" />
                  <span>{text}</span>
                </span>
              ))}
            </div>
          </ScrollReveal>

          {/* Subtle Floating Glass Status Badges (Desktop) */}
          <div className="hidden lg:flex flex-col items-end gap-3.5 pb-2 shrink-0">
            <div className="float-a rounded-2xl bg-white/14 backdrop-blur-xl border border-white/25 px-4 py-3 text-white shadow-[0_12px_32px_-12px_rgba(23,37,84,0.45)] flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-emerald-400/20 border border-emerald-300/40 text-emerald-200 flex items-center justify-center shrink-0">
                <CheckCircle2 size={17} strokeWidth={1.75} />
              </span>
              <div className="text-left leading-tight">
                <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-200">
                  Verified Resolution
                </p>
                <p className="text-xs font-semibold text-white mt-0.5">
                  Before &amp; after photo sign-off
                </p>
              </div>
            </div>

            <div className="float-b rounded-2xl bg-white/14 backdrop-blur-xl border border-[#D4AF37]/40 px-4 py-3 text-white shadow-[0_12px_32px_-12px_rgba(23,37,84,0.45)] flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-[#FDF8EC]/20 border border-[#D4AF37]/50 text-[#F3DC9B] flex items-center justify-center shrink-0">
                <Award size={17} strokeWidth={1.75} />
              </span>
              <div className="text-left leading-tight">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#F3DC9B]">
                  Volunteer Credentials
                </p>
                <p className="text-xs font-semibold text-white mt-0.5">
                  Accredited QR-verified certificates
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Smooth Deep-Sapphire Horizon Fade Behind Overlapping FeaturesStrip Card */}
      <div className="pointer-events-none absolute bottom-0 inset-x-0 h-28 bg-gradient-to-t from-[#172554]/55 via-[#1E3A8A]/20 to-transparent -z-10" />
    </header>
  );
}
