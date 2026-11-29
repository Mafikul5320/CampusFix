import Link from "next/link";
import { ArrowRight, Zap, MapPin, MessageSquare, Leaf } from "lucide-react";
import ScrollReveal from "@/components/home/ScrollReveal";

const features = [
  {
    href: "/dashboard/tickets/new",
    cta: "Report issue",
    icon: Zap,
    gradient: "from-indigo-500 to-blue-500",
    shadow: "shadow-indigo-500/30",
    title: "Quick Reporting",
    desc: "Report issues in minutes",
  },
  {
    href: "/track",
    cta: "Track live",
    icon: MapPin,
    gradient: "from-orange-400 to-rose-500",
    shadow: "shadow-orange-500/30",
    title: "Track Progress",
    desc: "See real-time updates",
  },
  {
    href: "/dashboard/chat",
    cta: "Open chat",
    icon: MessageSquare,
    gradient: "from-sky-400 to-cyan-500",
    shadow: "shadow-sky-500/30",
    title: "Live Communication",
    desc: "Chat with staff",
  },
  {
    href: "/campus-impact",
    cta: "View impact",
    icon: Leaf,
    gradient: "from-emerald-400 to-teal-500",
    shadow: "shadow-emerald-500/30",
    title: "Better Campus",
    desc: "A cleaner, smarter university",
  },
];

export default function FeaturesStrip() {
  return (
    <section id="features" className="relative z-20 -mt-28 px-4 md:px-8 max-w-7xl mx-auto">
      <ScrollReveal>
        <div className="bg-white/95 rounded-[2rem] border border-slate-200/70 shadow-[0_40px_90px_-30px_rgba(15,23,42,.35)] p-6 md:p-10 backdrop-blur">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {features.map((f) => (
              <Link
                key={f.title}
                href={f.href}
                className="feature-card group rounded-2xl border border-slate-100 bg-gradient-to-b from-white to-slate-50 p-6 text-center lg:text-left flex flex-col justify-between gap-4"
              >
                <div>
                  <div
                    className={`w-14 h-14 mx-auto lg:mx-0 rounded-2xl bg-gradient-to-br ${f.gradient} text-white flex items-center justify-center text-xl shadow-lg ${f.shadow} mb-5 transition-transform duration-300 group-hover:scale-105`}
                  >
                    <f.icon size={22} />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-1.5 group-hover:text-indigo-600 transition-colors">
                    {f.title}
                  </h3>
                  <p className="text-sm text-slate-500 leading-relaxed">{f.desc}</p>
                </div>

                <span className="inline-flex items-center justify-center lg:justify-start gap-1.5 text-xs font-extrabold text-indigo-600">
                  <span>{f.cta}</span>
                  <ArrowRight
                    size={13}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
