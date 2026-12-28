"use client";

import { MouseEvent, ReactNode } from "react";
import { LucideIcon } from "lucide-react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
} from "framer-motion";
import CardPatternBackdrop, {
  PatternVariant,
} from "@/components/ui/motion/CardPatternBackdrop";

export type MineralTone =
  | "sapphire"
  | "rose"
  | "gold"
  | "emerald"
  | "indigo"
  | "teal";

interface MineralThemeConfig {
  background: string;
  borderCls: string;
  shadowCls: string;
  accentTextCls: string;
  strokeHex: string;
}

const MINERAL_THEMES: Record<MineralTone, MineralThemeConfig> = {
  sapphire: {
    background: "linear-gradient(135deg, #FFFFFF 0%, #F8FAFF 48%, #E6F0FF 100%)",
    borderCls: "border-[#BFDBFE]/80 hover:border-[#93C5FD]",
    shadowCls:
      "shadow-[0_10px_28px_-12px_rgba(30,64,175,0.16),inset_0_1px_0_rgba(255,255,255,0.95)]",
    accentTextCls: "text-[#1E3A8A]",
    strokeHex: "#1E40AF",
  },
  rose: {
    background: "linear-gradient(135deg, #FFFFFF 0%, #FFF8F9 48%, #FFE4EC 100%)",
    borderCls: "border-[#FECDD3]/85 hover:border-[#FDA4AF]",
    shadowCls:
      "shadow-[0_10px_28px_-12px_rgba(225,29,72,0.14),inset_0_1px_0_rgba(255,255,255,0.95)]",
    accentTextCls: "text-[#BE123C]",
    strokeHex: "#E11D48",
  },
  gold: {
    background: "linear-gradient(135deg, #FFFFFF 0%, #FFFDF5 48%, #FEF0C7 100%)",
    borderCls: "border-[#F3D78B]/85 hover:border-[#E5BE5C]",
    shadowCls:
      "shadow-[0_10px_28px_-12px_rgba(180,134,40,0.16),inset_0_1px_0_rgba(255,255,255,0.95)]",
    accentTextCls: "text-[#92660E]",
    strokeHex: "#B48628",
  },
  emerald: {
    background: "linear-gradient(135deg, #FFFFFF 0%, #F5FDF9 48%, #DCFCE7 100%)",
    borderCls: "border-[#A7F3D0]/85 hover:border-[#6EE7B7]",
    shadowCls:
      "shadow-[0_10px_28px_-12px_rgba(5,150,105,0.15),inset_0_1px_0_rgba(255,255,255,0.95)]",
    accentTextCls: "text-[#047857]",
    strokeHex: "#059669",
  },
  indigo: {
    background: "linear-gradient(135deg, #FFFFFF 0%, #F9F8FF 48%, #EDE9FE 100%)",
    borderCls: "border-[#DDD6FE]/85 hover:border-[#C4B5FD]",
    shadowCls:
      "shadow-[0_10px_28px_-12px_rgba(79,70,229,0.14),inset_0_1px_0_rgba(255,255,255,0.95)]",
    accentTextCls: "text-[#4338CA]",
    strokeHex: "#4F46E5",
  },
  teal: {
    background: "linear-gradient(135deg, #FFFFFF 0%, #F4FCFC 48%, #CCFBF1 100%)",
    borderCls: "border-[#99F6E4]/85 hover:border-[#5EEAD4]",
    shadowCls:
      "shadow-[0_10px_28px_-12px_rgba(13,148,136,0.14),inset_0_1px_0_rgba(255,255,255,0.95)]",
    accentTextCls: "text-[#0F766E]",
    strokeHex: "#0D9488",
  },
};

interface KpiMineralCardProps {
  label: string;
  value: ReactNode;
  subtitle: ReactNode;
  icon: LucideIcon;
  tone: MineralTone;
  variant: PatternVariant;
  className?: string;
}

export default function KpiMineralCard({
  label,
  value,
  subtitle,
  icon: Icon,
  tone,
  variant,
  className = "",
}: KpiMineralCardProps) {
  const prefersReduced = useReducedMotion();
  const mouseX = useMotionValue(-300);
  const mouseY = useMotionValue(-300);

  const gloss = useMotionTemplate`radial-gradient(280px circle at ${mouseX}px ${mouseY}px, rgba(255, 255, 255, 0.72), transparent 72%)`;

  const theme = MINERAL_THEMES[tone];

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  const handleMouseLeave = () => {
    mouseX.set(-300);
    mouseY.set(-300);
  };

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      whileHover={prefersReduced ? undefined : { y: -3 }}
      transition={{ type: "spring", stiffness: 360, damping: 26 }}
      style={{ background: theme.background }}
      className={`group relative overflow-hidden rounded-2xl border p-4 sm:p-5 transition-colors duration-300 h-full ${theme.borderCls} ${theme.shadowCls} ${className}`}
    >
      {/* Fine-line mathematical SVG guilloché backdrop */}
      <CardPatternBackdrop variant={variant} strokeColor={theme.strokeHex} />

      {/* Cursor-tracking luminous mineral gloss */}
      {!prefersReduced && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{ background: gloss }}
        />
      )}

      {/* Subtle diagonal specular sweep on hover */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/45 to-transparent opacity-0 group-hover:opacity-100 group-hover:left-[140%] transition-all duration-1000 ease-out motion-reduce:hidden"
      />

      <div className="relative z-10 flex items-center justify-between gap-2.5 sm:gap-3 h-full">
        <div className="min-w-0">
          <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500 block leading-snug">
            {label}
          </span>
          <p className="text-3xl font-bold tracking-tight text-slate-950 mt-1 tabular-nums">
            {value}
          </p>
          <span className={`text-xs font-semibold block mt-1 leading-snug ${theme.accentTextCls}`}>
            {subtitle}
          </span>
        </div>

        <div
          className={`w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-white/80 backdrop-blur-md border border-white/95 shadow-[0_6px_18px_-6px_rgba(15,23,42,0.12),inset_0_1px_0_rgba(255,255,255,1)] flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3 motion-reduce:transition-none motion-reduce:group-hover:transform-none ${theme.accentTextCls}`}
        >
          <Icon size={21} strokeWidth={1.8} />
        </div>
      </div>
    </motion.div>
  );
}
