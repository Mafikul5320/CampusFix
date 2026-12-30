import Link from "next/link";
import ScrollReveal from "@/components/home/ScrollReveal";

interface CtaBannerProps {
  variant?: "ink" | "gradient";
}

export default function CtaBanner({ variant = "ink" }: CtaBannerProps) {
  void variant;
  return (
    <section id="contact" className="px-4 md:px-8 max-w-7xl mx-auto pb-24">
      <ScrollReveal>
        <div className="relative isolate overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#1E40AF] via-[#1E3A8A] to-[#172554] border border-[#D4AF37]/40 px-6 py-16 md:py-20 text-center shadow-[0_24px_56px_-22px_rgba(30,58,138,0.45)]">
          {/* Architectural Grid */}
          <div className="grid-pattern absolute inset-0 -z-10 opacity-35" />

          <h2 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight leading-tight max-w-3xl mx-auto">
            See something that needs fixing?{" "}
            <span className="text-[#F3DC9B]">Tell us.</span>
          </h2>
          <p className="mt-5 max-w-xl mx-auto text-slate-200/95">
            Every report helps keep our campus clean, safe, and well-maintained.
          </p>

          <div className="mt-9 flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/dashboard/tickets/new"
              className="bg-white text-[#1E3A8A] hover:bg-slate-50 px-8 py-4 font-bold rounded-full shadow-md transition whitespace-nowrap active:scale-[0.98]"
            >
              Report an Issue
            </Link>
            <Link
              href="/register"
              className="glass px-8 py-4 text-white font-bold rounded-full hover:bg-white/20 transition whitespace-nowrap active:scale-[0.98]"
            >
              Create Account
            </Link>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
