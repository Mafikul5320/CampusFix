"use client";

import { Suspense, useState } from "react";
import { usePathname } from "next/navigation";
import { RotateCcw, X } from "lucide-react";
import AiChatWindow from "@/components/ai/AiChatWindow";
import AiOrbLauncher, { AiBotMascotSvg } from "@/components/ai/AiOrbLauncher";
import { useSessionQuery } from "@/hooks/useAuth";

const HIDDEN_ROUTE_PREFIXES = ["/login", "/register", "/verify"] as const;

function FloatingAiWidgetContent() {
  const [isOpen, setIsOpen] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);

  const { data: sessionUser } = useSessionQuery();

  const handleReset = () => {
    setResetSignal((prev) => prev + 1);
  };

  return (
    <>
      {/* Floating Chat Popover */}
      <section
        aria-label="CampusFix AI Assistant"
        aria-hidden={!isOpen}
        className={`fixed bottom-24 right-4 sm:right-6 z-50 w-[calc(100vw-2rem)] sm:w-[420px] max-h-[82vh] h-[600px] rounded-3xl shadow-2xl border border-slate-200/80 bg-white overflow-hidden flex flex-col origin-bottom-right transition-all duration-200 ${
          isOpen
            ? "opacity-100 translate-y-0 scale-100 pointer-events-auto visible"
            : "opacity-0 translate-y-4 scale-95 pointer-events-none invisible"
        }`}
      >
        {/* Dark Ink Header */}
        <header className="px-4 py-3.5 bg-[#050816] text-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="relative w-10 h-10 rounded-2xl bg-slate-900 border border-indigo-400/35 flex items-center justify-center shadow-[0_0_16px_rgba(56,189,248,0.28)] shrink-0">
              <AiBotMascotSvg idPrefix="header" size={26} />
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[#050816]" />
            </div>

            <div className="min-w-0">
              <h3 className="text-sm font-extrabold tracking-tight truncate">
                CampusFix AI Assistant
              </h3>
              <p className="text-[11px] text-slate-300 font-medium truncate">
                Photo-to-Ticket Intake
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleReset}
              title="Reset Chat"
              aria-label="Reset Chat"
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-slate-200 hover:text-white flex items-center justify-center transition cursor-pointer"
            >
              <RotateCcw size={14} />
            </button>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              title="Close Assistant"
              aria-label="Close Assistant"
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-slate-200 hover:text-white flex items-center justify-center transition cursor-pointer"
            >
              <X size={15} />
            </button>
          </div>
        </header>

        <AiChatWindow
          user={sessionUser}
          resetSignal={resetSignal}
          onClose={() => setIsOpen(false)}
        />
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
