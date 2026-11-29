import Link from "next/link";
import ScrollReveal from "@/components/home/ScrollReveal";

export default function CtaBanner() {
  return (
    <section id="contact" className="px-4 md:px-8 max-w-7xl mx-auto pb-24">
      <ScrollReveal>
        <div className="relative isolate overflow-hidden rounded-[2rem] bg-[#050816] px-6 py-16 md:py-20 text-center">
          {/* Glow */}
          <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-[40rem] h-[20rem] rounded-full bg-indigo-500/30 blur-[110px] -z-10" />
          {/* Grid */}
          <div className="grid-pattern absolute inset-0 -z-10 opacity-60" />

          <h2 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight leading-tight max-w-3xl mx-auto">
            See something that needs fixing?{" "}
            <span className="text-gradient">Tell us.</span>
          </h2>
          <p className="text-slate-300 mt-5 max-w-xl mx-auto">
            Every report helps keep our university clean, safe and well-maintained.
          </p>

          <div className="mt-9 flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/dashboard/tickets/new"
              className="btn-primary px-8 py-4 text-white font-bold rounded-full"
            >
              Report a Problem
            </Link>
            <Link
              href="/register"
              className="glass px-8 py-4 text-white font-bold rounded-full hover:bg-white/20 transition"
            >
              Create an account
            </Link>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
