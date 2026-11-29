import Link from "next/link";
import ScrollReveal from "@/components/home/ScrollReveal";

interface CtaBannerProps {
  variant?: "ink" | "gradient";
}

export default function CtaBanner({ variant = "ink" }: CtaBannerProps) {
  const isGradient = variant === "gradient";

  return (
    <section id="contact" className="px-4 md:px-8 max-w-7xl mx-auto pb-24">
      <ScrollReveal>
        <div
          className={`relative isolate overflow-hidden rounded-[2rem] px-6 py-16 md:py-20 text-center ${
            isGradient
              ? "bg-gradient-to-br from-indigo-600 via-blue-600 to-cyan-600 shadow-[0_35px_80px_-30px_rgba(79,70,229,0.5)]"
              : "bg-[#050816]"
          }`}
        >
          {/* Glow */}
          <div
            className={`absolute -top-20 left-1/2 -translate-x-1/2 w-[40rem] h-[20rem] rounded-full blur-[110px] -z-10 ${
              isGradient ? "bg-cyan-300/35" : "bg-indigo-500/30"
            }`}
          />
          {/* Grid */}
          <div className="grid-pattern absolute inset-0 -z-10 opacity-60" />

          <h2 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight leading-tight max-w-3xl mx-auto">
            See something that needs fixing?{" "}
            <span className={isGradient ? "text-cyan-200" : "text-gradient"}>
              Tell us.
            </span>
          </h2>
          <p
            className={`mt-5 max-w-xl mx-auto ${
              isGradient ? "text-indigo-50/90" : "text-slate-300"
            }`}
          >
            Every report helps keep our university clean, safe and well-maintained.
          </p>

          <div className="mt-9 flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/dashboard/tickets/new"
              className={
                isGradient
                  ? "bg-white text-indigo-700 hover:bg-indigo-50 px-8 py-4 font-extrabold rounded-full shadow-lg transition"
                  : "btn-primary px-8 py-4 text-white font-bold rounded-full"
              }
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
