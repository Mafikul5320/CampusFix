"use client";

import { MouseEvent, ReactNode } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
} from "framer-motion";

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  hoverLift?: boolean;
  onClick?: () => void;
}

export default function SpotlightCard({
  children,
  className = "",
  hoverLift = true,
  onClick,
}: SpotlightCardProps) {
  const prefersReduced = useReducedMotion();
  const mouseX = useMotionValue(-300);
  const mouseY = useMotionValue(-300);

  const spotlight = useMotionTemplate`radial-gradient(360px circle at ${mouseX}px ${mouseY}px, rgba(30, 58, 138, 0.06), rgba(200, 162, 78, 0.045) 45%, transparent 78%)`;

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
      onClick={onClick}
      whileHover={hoverLift && !prefersReduced ? { y: -2.5 } : undefined}
      transition={{ type: "spring", stiffness: 360, damping: 28 }}
      className={`group relative overflow-hidden bg-white/95 backdrop-blur-xl border border-slate-200/85 rounded-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_1px_2px_rgba(15,23,42,0.04),0_12px_28px_-12px_rgba(30,58,138,0.09)] hover:border-blue-200/80 transition-colors ${className}`}
    >
      {!prefersReduced && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{ background: spotlight }}
        />
      )}
      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
}
