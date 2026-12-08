"use client";

import { Sparkles, X } from "lucide-react";

interface AiBotMascotSvgProps {
  idPrefix: string;
  size?: number;
}

export function AiBotMascotSvg({
  idPrefix,
  size = 30,
}: AiBotMascotSvgProps) {
  const frameGradId = `${idPrefix}-frame`;
  const eyeGlowId = `${idPrefix}-eye`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="ai-bot-float drop-shadow-[0_2px_8px_rgba(34,211,238,0.45)]"
    >
      <defs>
        <linearGradient
          id={frameGradId}
          x1="6"
          y1="6"
          x2="30"
          y2="31"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#A5B4FC" />
          <stop offset="50%" stopColor="#60A5FA" />
          <stop offset="100%" stopColor="#22D3EE" />
        </linearGradient>
        <linearGradient
          id={eyeGlowId}
          x1="0"
          y1="0"
          x2="0"
          y2="1"
        >
          <stop offset="0%" stopColor="#67E8F9" />
          <stop offset="100%" stopColor="#38BDF8" />
        </linearGradient>
      </defs>

      {/* Antenna */}
      <line
        x1="18"
        y1="6.5"
        x2="18"
        y2="10.5"
        stroke={`url(#${frameGradId})`}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="18" cy="5.2" r="2.2" fill="#22D3EE" />

      {/* Side ear pods */}
      <rect
        x="4.5"
        y="16.5"
        width="3"
        height="7"
        rx="1.5"
        fill="#6366F1"
      />
      <rect
        x="28.5"
        y="16.5"
        width="3"
        height="7"
        rx="1.5"
        fill="#22D3EE"
      />

      {/* Robot head */}
      <rect
        x="7.5"
        y="10.5"
        width="21"
        height="19"
        rx="7"
        fill="#0F172A"
        stroke={`url(#${frameGradId})`}
        strokeWidth="2"
      />

      {/* Glossy dark visor */}
      <rect
        x="10.5"
        y="14"
        width="15"
        height="10.5"
        rx="4"
        fill="#050816"
        stroke="rgba(148,163,184,0.22)"
        strokeWidth="1"
      />

      {/* Blinking cyber eyes */}
      <rect
        x="13.2"
        y="16.8"
        width="3.2"
        height="4.4"
        rx="1.6"
        fill={`url(#${eyeGlowId})`}
        className="ai-eye-blink"
      />
      <rect
        x="19.6"
        y="16.8"
        width="3.2"
        height="4.4"
        rx="1.6"
        fill={`url(#${eyeGlowId})`}
        className="ai-eye-blink"
      />

      {/* Friendly LED smile */}
      <path
        d="M15.2 26C16.2 26.9 19.8 26.9 20.8 26"
        stroke="#38BDF8"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

interface AiOrbLauncherProps {
  isOpen: boolean;
  onToggle: () => void;
}

export default function AiOrbLauncher({
  isOpen,
  onToggle,
}: AiOrbLauncherProps) {
  return (
    <div className="fixed bottom-6 right-6 z-50">
      <button
        type="button"
        onClick={onToggle}
        aria-label={isOpen ? "Close CampusFix AI" : "Open CampusFix AI"}
        aria-expanded={isOpen}
        className="group flex items-center gap-3.5 cursor-pointer focus:outline-none"
      >
        {/* Animated Floating Frosted Glass Callout Badge (Closed State) */}
        {!isOpen && (
          <div className="ai-pill-float hidden sm:flex items-center gap-2.5 pl-3 pr-3.5 py-2 rounded-2xl bg-[#050816]/90 backdrop-blur-xl border border-indigo-400/30 group-hover:border-cyan-400/60 shadow-[0_18px_42px_-12px_rgba(79,70,229,0.65),inset_0_1px_0_rgba(255,255,255,0.16)] group-hover:-translate-x-1 transition-all duration-300 relative overflow-hidden">
            <span className="absolute inset-0 ai-sheen-sweep pointer-events-none opacity-65" />

            <span className="relative w-7 h-7 rounded-xl bg-gradient-to-br from-indigo-500/35 via-blue-500/25 to-cyan-400/30 border border-cyan-300/35 flex items-center justify-center text-cyan-300 shrink-0">
              <Sparkles size={14} className="group-hover:rotate-12 transition-transform" />
            </span>

            <div className="relative text-left leading-tight">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-extrabold tracking-tight text-white">
                  CampusFix AI
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-emerald-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Live
                </span>
              </div>
              <p className="text-[10px] font-medium text-indigo-200/85 mt-0.5">
                Snap photo · Auto-report
              </p>
            </div>
          </div>
        )}

        {/* Multi-Layer Orbital AI Core / Close Toggle */}
        {isOpen ? (
          <div className="relative w-14 h-14 rounded-full btn-primary text-white flex items-center justify-center shadow-[0_14px_34px_-6px_rgba(79,70,229,0.75)] transition-transform duration-300 group-hover:scale-105 group-active:scale-95">
            <X size={22} />
          </div>
        ) : (
          <div className="relative w-16 h-16 rounded-full flex items-center justify-center transition-transform duration-300 group-hover:scale-110 group-active:scale-95">
            {/* Ambient Aurora Halo */}
            <span className="absolute -inset-2.5 rounded-full bg-gradient-to-tr from-indigo-600/60 via-blue-500/45 to-cyan-400/60 blur-xl ai-halo-breathe pointer-events-none" />

            {/* Sonar Pulse Wave */}
            <span className="absolute inset-0 rounded-full border border-cyan-400/65 ai-radar-ring pointer-events-none" />

            {/* Spinning Conic Neon Ring */}
            <span className="absolute inset-0 rounded-full ai-spin-conic shadow-[0_14px_36px_-6px_rgba(79,70,229,0.85)] pointer-events-none" />

            {/* Deep Obsidian Metallic Sphere Core */}
            <span className="relative z-10 w-[calc(100%-5px)] h-[calc(100%-5px)] rounded-full bg-[#050816] overflow-hidden flex items-center justify-center shadow-[inset_0_2px_12px_rgba(99,102,241,0.5)]">
              <span className="absolute inset-0 bg-[radial-gradient(circle_at_30%_25%,rgba(56,189,248,0.34),rgba(99,102,241,0.18)_48%,transparent_75%)] pointer-events-none" />
              <span className="absolute inset-0 ai-sheen-sweep pointer-events-none" />
              <span className="relative z-10">
                <AiBotMascotSvg idPrefix="orb" size={34} />
              </span>
            </span>

            {/* Orbiting Cyan Spark Satellite */}
            <span className="absolute -inset-1 ai-orbit-slow pointer-events-none">
              <span className="absolute top-0 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-cyan-300 shadow-[0_0_10px_#22d3ee]" />
            </span>

            {/* Live Status Dot */}
            <span className="absolute -top-0.5 -right-0.5 z-20 flex h-3.5 w-3.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-400 ring-2 ring-[#050816]" />
            </span>

            {/* Mobile tiny AI chip */}
            <span className="sm:hidden absolute -bottom-1.5 z-20 px-1.5 py-0.5 rounded-full bg-[#050816] border border-cyan-400/50 text-[9px] font-extrabold tracking-wider text-cyan-300 shadow-md">
              AI
            </span>
          </div>
        )}
      </button>
    </div>
  );
}
