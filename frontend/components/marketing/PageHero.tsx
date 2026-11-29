import type { ReactNode } from "react";
import Image from "next/image";
import { LucideIcon } from "lucide-react";

interface PageHeroProps {
  badgeIcon: LucideIcon;
  badgeText: string;
  titlePrefix: string;
  titleHighlight: string;
  description: string;
  children?: ReactNode;
}

export default function PageHero({
  badgeIcon: BadgeIcon,
  badgeText,
  titlePrefix,
  titleHighlight,
  description,
  children,
}: PageHeroProps) {
  return (
    <section className="relative isolate overflow-hidden bg-indigo-950 pt-32 pb-36 md:pt-40 md:pb-44">
      {/* Campus Photo Background */}
      <Image
        src="/campus-hero.jpg"
        alt="University campus building"
        fill
        priority
        unoptimized
        className="object-cover object-center scale-[1.03] -z-20"
      />

      {/* Balanced Indigo/Blue Translucent Scrim (preserves sky & brick details while keeping text legible) */}
      <div
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(65% 55% at 80% 15%, rgba(99, 102, 241, 0.32), transparent 65%), radial-gradient(55% 45% at 15% 85%, rgba(6, 182, 212, 0.25), transparent 65%), linear-gradient(180deg, rgba(30, 27, 75, 0.68) 0%, rgba(30, 58, 138, 0.52) 48%, rgba(15, 23, 42, 0.78) 100%)",
        }}
      />
      <div className="grid-pattern absolute inset-0 -z-10 opacity-45" />

      <div className="relative z-10 max-w-6xl mx-auto px-5 md:px-8 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-xs font-extrabold uppercase tracking-wider text-white mb-6">
          <BadgeIcon size={14} className="text-cyan-300" />
          <span>{badgeText}</span>
        </div>

        <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-white tracking-tight leading-[1.08] max-w-4xl mx-auto drop-shadow-[0_6px_24px_rgba(15,23,42,0.45)]">
          {titlePrefix}{" "}
          <span className="text-gradient">{titleHighlight}</span>
        </h1>

        <p className="text-slate-100/95 text-base md:text-lg mt-6 max-w-2xl mx-auto leading-relaxed drop-shadow-[0_2px_10px_rgba(15,23,42,0.35)]">
          {description}
        </p>

        {children && <div className="mt-9">{children}</div>}
      </div>
    </section>
  );
}
