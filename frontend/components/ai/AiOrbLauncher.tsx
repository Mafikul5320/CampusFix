"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Bot, Sparkles, X } from "lucide-react";

interface AiBotMascotSvgProps {
  idPrefix?: string;
  size?: number;
}

export function AiBotMascotSvg({ size = 18 }: AiBotMascotSvgProps) {
  return <Bot size={size} strokeWidth={1.75} className="text-[#1E3A8A]" />;
}

interface AiOrbLauncherProps {
  isOpen: boolean;
  compactMode?: boolean;
  showPublicPill?: boolean;
  onToggle: () => void;
}

export default function AiOrbLauncher({
  isOpen,
  compactMode = false,
  showPublicPill = false,
  onToggle,
}: AiOrbLauncherProps) {
  const prefersReduced = useReducedMotion();

  return (
    <div
      className={`fixed bottom-6 right-4 sm:right-6 z-50 ${
        compactMode ? "hidden md:flex" : "flex"
      } items-center`}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-label={isOpen ? "Close CampusFix AI" : "Open CampusFix AI"}
        aria-expanded={isOpen}
        className="group relative flex items-center gap-3 cursor-pointer focus:outline-none"
      >
        {/* Context-Aware Label Badge */}
        {!isOpen && compactMode && (
          <div className="hidden md:block opacity-0 translate-x-2 scale-95 pointer-events-none group-hover:opacity-100 group-hover:translate-x-0 group-hover:scale-100 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:scale-100 transition-all duration-200">
            <div className="rounded-full bg-white/95 backdrop-blur-xl border border-[#E5C97B]/60 shadow-[0_8px_24px_-6px_rgba(30,58,138,0.22)] px-3.5 py-1.5 flex items-center gap-2 text-xs font-extrabold text-[#1E3A8A] whitespace-nowrap">
              <Sparkles
                size={13}
                strokeWidth={1.9}
                className="text-[#C8A24E] shrink-0"
              />
              <span>CampusFix AI &middot; Snap &amp; Report</span>
            </div>
          </div>
        )}

        <AnimatePresence>
          {!isOpen && !compactMode && showPublicPill && (
            <motion.div
              initial={
                prefersReduced
                  ? { opacity: 0 }
                  : { opacity: 0, x: 10, scale: 0.94 }
              }
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={
                prefersReduced
                  ? { opacity: 0 }
                  : { opacity: 0, x: 8, scale: 0.95 }
              }
              transition={
                prefersReduced
                  ? { duration: 0.15 }
                  : { type: "spring", stiffness: 340, damping: 26 }
              }
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/90 backdrop-blur-md border border-[#E5C97B]/60 shadow-md text-xs font-semibold text-[#1E3A8A] whitespace-nowrap transition-all duration-200 group-hover:border-[#D4AF37] group-hover:shadow-lg group-hover:-translate-x-0.5 group-focus-visible:ring-2 group-focus-visible:ring-[#1E3A8A]/30"
            >
              <Sparkles
                className="w-3.5 h-3.5 text-[#C8A24E] shrink-0"
                strokeWidth={2}
              />
              <span>AI Quick Report</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Sculptural Kinetic Royal Sapphire & Champagne-Gold Orb */}
        {isOpen ? (
          <motion.div
            whileHover={prefersReduced ? undefined : { scale: 1.08 }}
            whileTap={prefersReduced ? undefined : { scale: 0.94 }}
            className="w-14 h-14 rounded-full bg-gradient-to-br from-[#2563EB] via-[#1E3A8A] to-[#172554] text-white border border-[#D4AF37]/55 shadow-[inset_0_1px_1px_rgba(255,255,255,0.45),0_12px_28px_-6px_rgba(30,58,138,0.45)] flex items-center justify-center group-focus-visible:ring-4 group-focus-visible:ring-[#1E3A8A]/30"
          >
            <X
              size={22}
              strokeWidth={1.9}
              className="group-hover:rotate-90 transition-transform duration-200"
            />
          </motion.div>
        ) : (
          <div className="relative w-14 h-14 rounded-full flex items-center justify-center">
            {/* Periodic Luxury Radar Halo (Every 4.5s) */}
            {!prefersReduced && (
              <motion.span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full border border-[#D4AF37]/55 bg-gradient-to-tr from-[#2563EB]/20 to-[#E5C97B]/25"
                initial={{ scale: 1, opacity: 0 }}
                animate={{
                  scale: [1, 1.05, 1.55, 1.55],
                  opacity: [0, 0.4, 0, 0],
                }}
                transition={{
                  duration: 4.5,
                  times: [0, 0.08, 0.42, 1],
                  repeat: Infinity,
                  ease: "easeOut",
                }}
              />
            )}

            {/* Gentle Levitation & Tactile Spring Interaction */}
            <motion.div
              animate={prefersReduced ? { y: 0 } : { y: [0, -3.5, 0] }}
              transition={
                prefersReduced
                  ? undefined
                  : { duration: 3.8, repeat: Infinity, ease: "easeInOut" }
              }
              whileHover={prefersReduced ? undefined : { scale: 1.08 }}
              whileTap={prefersReduced ? undefined : { scale: 0.94 }}
              className="relative w-14 h-14 rounded-full flex items-center justify-center"
            >
              {/* Rotating Hairline Champagne-Gold Orbit Ring */}
              <motion.svg
                aria-hidden="true"
                viewBox="0 0 68 68"
                className="pointer-events-none absolute -inset-[6px] w-[68px] h-[68px]"
                animate={prefersReduced ? { rotate: 0 } : { rotate: 360 }}
                transition={
                  prefersReduced
                    ? undefined
                    : { duration: 12, repeat: Infinity, ease: "linear" }
                }
              >
                <circle
                  cx="34"
                  cy="34"
                  r="30"
                  fill="none"
                  stroke="rgba(212,175,55,0.22)"
                  strokeWidth="0.75"
                />
                <path
                  d="M 49 59.98 A 30 30 0 1 1 34 4"
                  fill="none"
                  stroke="#D4AF37"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                />
                <circle
                  cx="34"
                  cy="4"
                  r="3.8"
                  fill="rgba(243,220,155,0.42)"
                />
                <circle
                  cx="34"
                  cy="4"
                  r="2.2"
                  fill="#F3DC9B"
                  stroke="#D4AF37"
                  strokeWidth="0.5"
                />
              </motion.svg>

              {/* Core Glossy Royal Sapphire Radial Sphere */}
              <span className="relative z-10 w-14 h-14 rounded-full overflow-hidden bg-gradient-to-br from-[#2563EB] via-[#1E3A8A] to-[#172554] border border-white/25 shadow-[inset_0_1px_1px_rgba(255,255,255,0.45),0_12px_28px_-6px_rgba(30,58,138,0.45)] flex items-center justify-center text-white group-focus-visible:ring-4 group-focus-visible:ring-[#1E3A8A]/30">
                {/* Top Specular Highlight */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-2.5 top-1 h-4 rounded-full bg-gradient-to-b from-white/28 to-transparent"
                />

                {/* Periodic Diagonal White-Gold Specular Glint (Every 5s) */}
                {!prefersReduced && (
                  <motion.span
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-y-4 left-0 w-7 -skew-x-12 bg-gradient-to-r from-transparent via-[#F3DC9B]/45 to-transparent"
                    initial={{ x: -48 }}
                    animate={{ x: [-48, 84] }}
                    transition={{
                      duration: 1.1,
                      repeat: Infinity,
                      repeatDelay: 3.9,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  />
                )}

                <Sparkles
                  size={22}
                  strokeWidth={1.85}
                  className="relative z-10 text-white transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110"
                />
              </span>

              {/* Live Breathing Emerald Status Dot */}
              <motion.span
                aria-hidden="true"
                animate={
                  prefersReduced
                    ? { scale: 1, opacity: 1 }
                    : { scale: [1, 1.14, 1], opacity: [0.95, 1, 0.95] }
                }
                transition={
                  prefersReduced
                    ? undefined
                    : { duration: 2.4, repeat: Infinity, ease: "easeInOut" }
                }
                className="absolute -top-0.5 -right-0.5 z-20 w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-white shadow-xs"
              />
            </motion.div>
          </div>
        )}
      </button>
    </div>
  );
}
