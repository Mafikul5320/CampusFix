"use client";

import { Camera, Sparkles, X } from "lucide-react";

interface AiBotMascotSvgProps {
  idPrefix: string;
  size?: number;
}

export function AiBotMascotSvg({
  idPrefix,
  size = 34,
}: AiBotMascotSvgProps) {
  const shellGradId = `${idPrefix}-shell`;
  const rimGradId = `${idPrefix}-rim`;
  const visorGradId = `${idPrefix}-visor`;
  const eyeGradId = `${idPrefix}-eye`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="ai-bot-float drop-shadow-[0_4px_12px_rgba(34,211,238,0.45)]"
    >
      <defs>
        <linearGradient
          id={shellGradId}
          x1="10"
          y1="10"
          x2="38"
          y2="40"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#1E293B" />
          <stop offset="55%" stopColor="#0F172A" />
          <stop offset="100%" stopColor="#050816" />
        </linearGradient>

        <linearGradient
          id={rimGradId}
          x1="8"
          y1="8"
          x2="40"
          y2="40"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#C7D2FE" />
          <stop offset="50%" stopColor="#60A5FA" />
          <stop offset="100%" stopColor="#22D3EE" />
        </linearGradient>

        <linearGradient
          id={visorGradId}
          x1="12"
          y1="17"
          x2="36"
          y2="31"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#09132E" />
          <stop offset="100%" stopColor="#030712" />
        </linearGradient>

        <linearGradient
          id={eyeGradId}
          x1="0"
          y1="0"
          x2="0"
          y2="1"
        >
          <stop offset="0%" stopColor="#A5F3FC" />
          <stop offset="55%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#6366F1" />
        </linearGradient>
      </defs>

      {/* Hovering AI Vision Spark Crest */}
      <path
        d="M24 4.5L25.4 8.1L29 9.5L25.4 10.9L24 14.5L22.6 10.9L19 9.5L22.6 8.1L24 4.5Z"
        fill="#22D3EE"
      />
      <path
        d="M17.5 11.2C19.6 9.8 28.4 9.8 30.5 11.2"
        stroke="#38BDF8"
        strokeOpacity="0.65"
        strokeWidth="1.5"
        strokeLinecap="round"
      />

      {/* Side Optical Ear Pods */}
      <rect
        x="5.2"
        y="20.5"
        width="4"
        height="10.5"
        rx="2"
        fill="#4F46E5"
        stroke="#A5B4FC"
        strokeOpacity="0.5"
        strokeWidth="1"
      />
      <rect
        x="38.8"
        y="20.5"
        width="4"
        height="10.5"
        rx="2"
        fill="#0891B2"
        stroke="#67E8F9"
        strokeOpacity="0.6"
        strokeWidth="1"
      />

      {/* Sculpted Cyber Helmet Shell */}
      <rect
        x="9.2"
        y="13.5"
        width="29.6"
        height="24.5"
        rx="11"
        fill={`url(#${shellGradId})`}
        stroke={`url(#${rimGradId})`}
        strokeWidth="2.1"
      />

      {/* Top Specular Metallic Rim */}
      <path
        d="M15.5 16.5C19 15 29 15 32.5 16.5"
        stroke="white"
        strokeOpacity="0.32"
        strokeWidth="1.4"
        strokeLinecap="round"
      />

      {/* Panoramic Obsidian Visor */}
      <rect
        x="12.5"
        y="18.2"
        width="23"
        height="13.8"
        rx="6.2"
        fill={`url(#${visorGradId})`}
        stroke="rgba(56,189,248,0.28)"
        strokeWidth="1.1"
      />

      {/* Subtle Glass Reflection Streak inside Visor */}
      <path
        d="M15.5 20.5H24.5"
        stroke="rgba(165,243,252,0.28)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />

      {/* Blinking Dual Optical Cyber Eyes */}
      <g className="ai-eye-blink">
        <rect
          x="16.4"
          y="21.4"
          width="4.4"
          height="6.4"
          rx="2.2"
          fill={`url(#${eyeGradId})`}
        />
        <circle cx="18.6" cy="23.2" r="1.1" fill="#ECFEFF" />
      </g>

      <g className="ai-eye-blink">
        <rect
          x="27.2"
          y="21.4"
          width="4.4"
          height="6.4"
          rx="2.2"
          fill={`url(#${eyeGradId})`}
        />
        <circle cx="29.4" cy="23.2" r="1.1" fill="#ECFEFF" />
      </g>

      {/* Luminous CampusFix Telemetry Smile Arc */}
      <path
        d="M20.2 33.8C22.2 35.1 25.8 35.1 27.8 33.8"
        stroke="#38BDF8"
        strokeWidth="1.9"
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
        {/* Floating Iridescent Obsidian-Glass Dock Pill (Closed State) */}
        {!isOpen && (
          <div className="ai-pill-float hidden sm:block rounded-2xl p-[1px] bg-gradient-to-r from-indigo-400/55 via-cyan-400/45 to-indigo-500/45 group-hover:from-cyan-300/75 group-hover:to-indigo-400/75 shadow-[0_20px_44px_-12px_rgba(5,8,22,0.65),0_0_24px_-6px_rgba(79,70,229,0.55)] group-hover:-translate-x-1 transition-all duration-300">
            <div className="relative overflow-hidden rounded-[15px] bg-[#050816]/95 backdrop-blur-2xl px-3.5 py-2 flex items-center gap-2.5">
              <span className="ai-dot-grid absolute inset-0 opacity-30 pointer-events-none" />
              <span className="absolute inset-0 ai-sheen-sweep pointer-events-none opacity-65" />

              <span className="relative w-7 h-7 rounded-xl bg-gradient-to-br from-indigo-500/35 via-blue-500/25 to-cyan-400/30 border border-cyan-300/35 flex items-center justify-center text-cyan-300 shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
                <Camera size={13} className="group-hover:scale-110 transition-transform" />
              </span>

              <div className="relative text-left leading-tight">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-extrabold tracking-tight text-white">
                    CampusFix AI
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 px-1.5 py-0.5 text-[8.5px] font-extrabold uppercase tracking-wider text-emerald-300">
                    <Sparkles size={8} />
                    Vision
                  </span>
                </div>
                <p className="text-[10px] font-medium text-indigo-200/85 mt-0.5">
                  Snap photo · Report in 10s
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Flagship Multi-Ring Quantum AI Orb / Sleek Obsidian Close Button */}
        {isOpen ? (
          <div className="relative w-14 h-14 rounded-full p-[1.5px] bg-gradient-to-br from-indigo-400 via-blue-400 to-cyan-400 shadow-[0_16px_38px_-6px_rgba(79,70,229,0.75)] transition-transform duration-300 group-hover:scale-105 group-active:scale-95">
            <div className="w-full h-full rounded-full bg-[#050816] text-white flex items-center justify-center">
              <X
                size={21}
                className="group-hover:rotate-90 transition-transform duration-200"
              />
            </div>
          </div>
        ) : (
          <div className="relative w-[68px] h-[68px] rounded-full flex items-center justify-center transition-transform duration-300 group-hover:scale-110 group-active:scale-95">
            {/* Wide Ambient Aurora Halo */}
            <span className="absolute -inset-3 rounded-full bg-gradient-to-tr from-indigo-600/65 via-blue-500/45 to-cyan-400/65 blur-xl ai-halo-breathe pointer-events-none" />

            {/* Outer Counter-Rotating Dashed Cyber Orbit */}
            <span className="absolute -inset-1.5 rounded-full border border-dashed border-cyan-300/40 ai-orbit-reverse pointer-events-none" />

            {/* Sonar Pulse Wave */}
            <span className="absolute inset-0 rounded-full border border-cyan-400/65 ai-radar-ring pointer-events-none" />

            {/* Spinning Holographic Conic Neon Rim */}
            <span className="absolute inset-0 rounded-full ai-spin-conic shadow-[0_16px_40px_-6px_rgba(79,70,229,0.85)] pointer-events-none" />

            {/* Recessed Obsidian 3D Sphere Core */}
            <span className="relative z-10 w-[calc(100%-5px)] h-[calc(100%-5px)] rounded-full bg-[#050816] overflow-hidden flex items-center justify-center shadow-[inset_0_3px_14px_rgba(99,102,241,0.55)]">
              <span className="ai-dot-grid absolute inset-0 opacity-30 pointer-events-none" />
              <span className="absolute inset-0 bg-[radial-gradient(circle_at_28%_22%,rgba(56,189,248,0.38),rgba(99,102,241,0.2)_50%,transparent_78%)] pointer-events-none" />
              <span className="absolute inset-0 ai-sheen-sweep pointer-events-none" />
              <span className="relative z-10">
                <AiBotMascotSvg idPrefix="orb" size={38} />
              </span>
            </span>

            {/* Orbiting Cyan Photon Satellite */}
            <span className="absolute -inset-1.5 ai-orbit-slow pointer-events-none">
              <span className="absolute top-0 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-cyan-300 shadow-[0_0_12px_#22d3ee]" />
            </span>

            {/* Live Emerald Beacon */}
            <span className="absolute top-0 right-0 z-20 flex h-3.5 w-3.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-400 ring-2 ring-[#050816]" />
            </span>

            {/* Mobile Micro Label */}
            <span className="sm:hidden absolute -bottom-1.5 z-20 px-2 py-0.5 rounded-full bg-[#050816] border border-cyan-400/50 text-[8.5px] font-extrabold uppercase tracking-wider text-cyan-300 shadow-md">
              Vision AI
            </span>
          </div>
        )}
      </button>
    </div>
  );
}
