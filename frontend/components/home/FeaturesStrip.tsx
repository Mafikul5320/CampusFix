import { Zap, MapPin, MessageSquare, Leaf } from "lucide-react";
import ScrollReveal from "@/components/home/ScrollReveal";

const features = [
  {
    icon: Zap,
    gradient: "from-indigo-500 to-blue-500",
    shadow: "shadow-indigo-500/30",
    title: "Quick Reporting",
    desc: "Report issues in minutes",
  },
  {
    icon: MapPin,
    gradient: "from-orange-400 to-rose-500",
    shadow: "shadow-orange-500/30",
    title: "Track Progress",
    desc: "See real-time updates",
  },
  {
    icon: MessageSquare,
    gradient: "from-sky-400 to-cyan-500",
    shadow: "shadow-sky-500/30",
    title: "Live Communication",
    desc: "Chat with staff",
  },
  {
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
              <div
                key={f.title}
                className="feature-card rounded-2xl border border-slate-100 bg-gradient-to-b from-white to-slate-50 p-6 text-center lg:text-left"
              >
                <div
                  className={`w-14 h-14 mx-auto lg:mx-0 rounded-2xl bg-gradient-to-br ${f.gradient} text-white flex items-center justify-center text-xl shadow-lg ${f.shadow} mb-5`}
                >
                  <f.icon size={22} />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-1.5">{f.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
