import Link from "next/link";
import { ArrowRight, Zap, MapPin, MessageSquare, Leaf } from "lucide-react";
import ScrollReveal from "@/components/home/ScrollReveal";

const features = [
  {
    href: "/dashboard/tickets/new",
    cta: "Report issue",
    icon: Zap,
    gradient:
      "from-[#1E40AF] via-[#1E3A8A] to-[#172554] border border-[#D4AF37]/45",
    iconColor: "text-[#F3DC9B]",
    shadow:
      "shadow-[inset_0_1px_1px_rgba(255,255,255,0.35),0_12px_24px_-6px_rgba(30,58,138,0.42)]",
    title: "Quick Reporting",
    desc: "Report issues in minutes",
  },
  {
    href: "/track",
    cta: "Track live",
    icon: MapPin,
    gradient:
      "from-[#D4AF37] via-[#C8A24E] to-[#9A7422] border border-[#F3DC9B]/60",
    iconColor: "text-white",
    shadow:
      "shadow-[inset_0_1px_1px_rgba(255,255,255,0.4),0_12px_24px_-6px_rgba(154,116,34,0.36)]",
    title: "Track Progress",
    desc: "See real-time updates",
  },
  {
    href: "/dashboard/chat",
    cta: "Open chat",
    icon: MessageSquare,
    gradient:
      "from-[#0284C7] via-[#0369A1] to-[#0C4A6E] border border-sky-200/40",
    iconColor: "text-white",
    shadow:
      "shadow-[inset_0_1px_1px_rgba(255,255,255,0.35),0_12px_24px_-6px_rgba(3,105,161,0.36)]",
    title: "Live Communication",
    desc: "Chat with staff",
  },
  {
    href: "/campus-impact",
    cta: "View impact",
    icon: Leaf,
    gradient:
      "from-[#10B981] via-[#059669] to-[#065F46] border border-emerald-200/40",
    iconColor: "text-white",
    shadow:
      "shadow-[inset_0_1px_1px_rgba(255,255,255,0.35),0_12px_24px_-6px_rgba(5,150,105,0.36)]",
    title: "Better Campus",
    desc: "A cleaner, smarter university",
  },
];

export default function FeaturesStrip() {
  return (
    <section id="features" className="relative z-20 -mt-28 px-4 md:px-8 max-w-7xl mx-auto">
      <ScrollReveal>
        <div className="bg-white/95 rounded-[2rem] border border-slate-200/80 shadow-[0_28px_68px_-24px_rgba(30,58,138,0.22)] p-6 md:p-10 backdrop-blur">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {features.map((f) => (
              <Link
                key={f.title}
                href={f.href}
                className="feature-card group rounded-2xl border border-slate-100 bg-gradient-to-b from-white to-slate-50/70 p-6 text-center lg:text-left flex flex-col justify-between gap-4"
              >
                <div>
                  <div
                    className={`w-14 h-14 mx-auto lg:mx-0 rounded-2xl bg-gradient-to-br ${f.gradient} ${f.iconColor} flex items-center justify-center text-xl ${f.shadow} mb-5 transition-transform duration-300 group-hover:scale-105`}
                  >
                    <f.icon size={22} strokeWidth={1.9} />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-1.5 group-hover:text-[#1E3A8A] transition-colors">
                    {f.title}
                  </h3>
                  <p className="text-sm text-slate-500 leading-relaxed">{f.desc}</p>
                </div>

                <span className="inline-flex items-center justify-center lg:justify-start gap-1.5 text-xs font-extrabold text-[#1E3A8A]">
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
