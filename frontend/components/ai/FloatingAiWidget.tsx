"use client";

import { Suspense, useState } from "react";
import { usePathname } from "next/navigation";
import { Maximize2, Minimize2, RotateCcw, Sparkles, X } from "lucide-react";
import AiChatWindow from "@/components/ai/AiChatWindow";
import AiOrbLauncher, { AiBotMascotSvg } from "@/components/ai/AiOrbLauncher";
import { useSessionQuery } from "@/hooks/useAuth";

const HIDDEN_ROUTE_PREFIXES = ["/login", "/register", "/verify"] as const;

function FloatingAiWidgetContent() {
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);

  const { data: sessionUser } = useSessionQuery();

  const handleReset = () => {
    setResetSignal((prev) => prev + 1);
  };

  return (
    <>
      {/* Ultra-Premium Floating AI Workspace Popover */}
      <section
        aria-label="CampusFix AI Assistant"
        aria-hidden={!isOpen}
        className={`fixed bottom-24 right-4 sm:right-6 z-50 w-[calc(100vw-2rem)] ${
          isExpanded
            ? "sm:w-[500px] h-[680px]"
            : "sm:w-[432px] h-[620px]"
        } max-h-[84vh] rounded-[28px] p-[1px] bg-gradient-to-br from-indigo-400/45 via-slate-200/80 to-cyan-400/45 shadow-[0_32px_90px_-18px_rgba(5,8,22,0.48),0_0_0_1px_rgba(99,102,241,0.12)] flex flex-col origin-bottom-right transition-all duration-300 ${
          isOpen
            ? "opacity-100 translate-y-0 scale-100 pointer-events-auto visible"
            : "opacity-0 translate-y-5 scale-95 pointer-events-none invisible"
        }`}
      >
        <div className="w-full h-full rounded-[27px] bg-white/95 backdrop-blur-2xl overflow-hidden flex flex-col">
          {/* Signature Obsidian Mesh Header */}
          <header className="relative px-4 py-3.5 bg-[#050816] text-white flex items-center justify-between gap-3 shrink-0 overflow-hidden">
            {/* Subtle Header Mesh Glow & Grid */}
            <div className="ai-dot-grid absolute inset-0 opacity-40 pointer-events-none" />
            <div className="absolute -top-10 -left-8 w-36 h-36 rounded-full bg-indigo-600/30 blur-2xl pointer-events-none" />
            <div className="absolute -bottom-12 right-0 w-36 h-36 rounded-full bg-cyan-500/20 blur-2xl pointer-events-none" />
            <div className="absolute bottom-0 inset-x-0 h-[1px] bg-gradient-to-r from-indigo-500/50 via-cyan-400/60 to-transparent pointer-events-none" />

            <div className="relative flex items-center gap-3 min-w-0">
              <div className="relative w-10 h-10 rounded-2xl bg-slate-900/95 border border-indigo-400/40 flex items-center justify-center shadow-[0_0_20px_rgba(56,189,248,0.28)] shrink-0">
                <AiBotMascotSvg idPrefix="header" size={26} />
                <span className="absolute -bottom-0.5 -right-0.5 flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400 ring-2 ring-[#050816]" />
                </span>
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h3 className="text-[13.5px] font-extrabold tracking-tight text-white truncate">
                    CampusFix AI
                  </h3>
                  <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-indigo-500/25 to-cyan-500/25 border border-cyan-400/35 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-cyan-300 shrink-0">
                    <Sparkles size={9} />
                    Vision
                  </span>
                </div>
                <p className="text-[10.5px] text-slate-300/90 font-medium truncate mt-0.5">
                  {sessionUser
                    ? "Photo-to-Ticket Concierge · Ready"
                    : "Campus Guide & AI Intake"}
                </p>
              </div>
            </div>

            <div className="relative flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setIsExpanded((prev) => !prev)}
                title={isExpanded ? "Compact View" : "Expand View"}
                aria-label={isExpanded ? "Compact View" : "Expand View"}
                className="hidden sm:flex w-8 h-8 rounded-xl bg-white/8 hover:bg-white/16 border border-white/10 text-slate-300 hover:text-white items-center justify-center transition cursor-pointer"
              >
                {isExpanded ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
              </button>

              <button
                type="button"
                onClick={handleReset}
                title="Start New Conversation"
                aria-label="Reset Chat"
                className="w-8 h-8 rounded-xl bg-white/8 hover:bg-white/16 border border-white/10 text-slate-300 hover:text-white flex items-center justify-center transition cursor-pointer group"
              >
                <RotateCcw
                  size={13}
                  className="group-hover:-rotate-45 transition-transform duration-200"
                />
              </button>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Close Assistant"
                aria-label="Close Assistant"
                className="w-8 h-8 rounded-xl bg-white/8 hover:bg-rose-500/25 border border-white/10 hover:border-rose-400/30 text-slate-300 hover:text-white flex items-center justify-center transition cursor-pointer"
              >
                <X size={14} />
              </button>
            </div>
          </header>

          <AiChatWindow
            user={sessionUser}
            resetSignal={resetSignal}
            onClose={() => setIsOpen(false)}
          />
        </div>
      </section>

      {/* Ultra-Premium Orbital AI Launcher */}
      <AiOrbLauncher
        isOpen={isOpen}
        onToggle={() => setIsOpen((prev) => !prev)}
      />
    </>
  );
}

function FloatingAiWidgetRouteGate() {
  const pathname = usePathname();

  const shouldHide = HIDDEN_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname?.startsWith(`${prefix}/`)
  );

  if (shouldHide) {
    return null;
  }

  return <FloatingAiWidgetContent />;
}

export default function FloatingAiWidget() {
  return (
    <Suspense fallback={null}>
      <FloatingAiWidgetRouteGate />
    </Suspense>
  );
}
