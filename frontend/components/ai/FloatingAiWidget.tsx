"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Bot, Maximize2, Minimize2, RotateCcw, Sparkles, X } from "lucide-react";
import AiChatWindow from "@/components/ai/AiChatWindow";
import AiHomeGreetingCard from "@/components/ai/AiHomeGreetingCard";
import AiOrbLauncher from "@/components/ai/AiOrbLauncher";
import { useSessionQuery } from "@/hooks/useAuth";

const HIDDEN_ROUTE_PREFIXES = ["/login", "/register", "/verify"] as const;
const HOME_GREETED_STORAGE_KEY = "campusfix_ai_home_greeted";
const HOME_GREETING_DELAY_MS = 3_000;

export const OPEN_AI_WIDGET_EVENT = "campusfix:open-ai-widget";

export function openCampusFixAiWidget() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(OPEN_AI_WIDGET_EVENT));
  }
}

function FloatingAiWidgetContent({
  isHomeRoute,
  isDashboardRoute,
}: {
  isHomeRoute: boolean;
  isDashboardRoute: boolean;
}) {
  const prefersReduced = useReducedMotion();
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const [isGreetingVisible, setIsGreetingVisible] = useState(false);
  const [isHomeGreeted, setIsHomeGreeted] = useState(false);

  const { data: sessionUser } = useSessionQuery();

  const markHomeGreeted = useCallback(() => {
    try {
      window.sessionStorage.setItem(HOME_GREETED_STORAGE_KEY, "1");
    } catch {
      // Ignore storage access restrictions
    }
    setIsHomeGreeted(true);
    setIsGreetingVisible(false);
  }, []);

  useEffect(() => {
    const handleOpen = () => {
      markHomeGreeted();
      setIsOpen(true);
    };
    window.addEventListener(OPEN_AI_WIDGET_EVENT, handleOpen);
    return () => window.removeEventListener(OPEN_AI_WIDGET_EVENT, handleOpen);
  }, [markHomeGreeted]);

  useEffect(() => {
    if (!isHomeRoute || isOpen) {
      const hideTimer = window.setTimeout(() => {
        setIsGreetingVisible(false);
      }, 0);
      return () => window.clearTimeout(hideTimer);
    }

    let alreadyGreeted = false;
    try {
      alreadyGreeted =
        window.sessionStorage.getItem(HOME_GREETED_STORAGE_KEY) === "1";
    } catch {
      alreadyGreeted = false;
    }

    if (alreadyGreeted) {
      const syncTimer = window.setTimeout(() => {
        setIsHomeGreeted(true);
        setIsGreetingVisible(false);
      }, 0);
      return () => window.clearTimeout(syncTimer);
    }

    const delayTimer = window.setTimeout(() => {
      setIsGreetingVisible(true);
    }, HOME_GREETING_DELAY_MS);

    return () => window.clearTimeout(delayTimer);
  }, [isHomeRoute, isOpen]);

  const handleReset = () => {
    setResetSignal((prev) => prev + 1);
  };

  const handleToggleLauncher = () => {
    if (!isOpen) {
      markHomeGreeted();
      setIsOpen(true);
      return;
    }
    setIsOpen(false);
  };

  const handleOpenAiFromGreeting = useCallback(() => {
    markHomeGreeted();
    setIsOpen(true);
  }, [markHomeGreeted]);

  const handleDismissGreeting = useCallback(() => {
    if (!isHomeRoute) return;
    markHomeGreeted();
  }, [isHomeRoute, markHomeGreeted]);

  const shouldShowGreeting =
    isHomeRoute && !isOpen && !isHomeGreeted && isGreetingVisible;

  const showPublicPill =
    !isOpen && !isDashboardRoute && (!isHomeRoute || isHomeGreeted);

  return (
    <>
      {/* Spring-Animated Royal Sapphire & Porcelain AI Concierge Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.section
            aria-label="CampusFix AI Assistant"
            initial={
              prefersReduced
                ? { opacity: 1 }
                : { opacity: 0, y: 16, scale: 0.96 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, y: 12, scale: 0.97 }
            }
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            className={`fixed bottom-24 right-4 sm:right-6 z-50 w-[calc(100vw-2rem)] ${isExpanded
              ? "sm:w-[500px] h-[680px]"
              : "sm:w-[432px] h-[620px]"
              } max-h-[84vh] rounded-3xl border border-slate-200/90 bg-white/95 backdrop-blur-2xl shadow-[0_24px_64px_-16px_rgba(30,58,138,0.28),0_0_0_1px_rgba(212,175,55,0.18)] flex flex-col origin-bottom-right overflow-hidden`}
          >
            {/* Royal Sapphire Header with Champagne Gold Accent */}
            <header className="relative px-4 py-3.5 bg-gradient-to-r from-[#1E40AF] via-[#1E3A8A] to-[#172554] border-b border-[#D4AF37]/40 text-white flex items-center justify-between gap-3 shrink-0">
              <div className="relative flex items-center gap-3 min-w-0">
                <div className="relative w-10 h-10 rounded-xl bg-white/12 border border-[#D4AF37]/50 flex items-center justify-center shrink-0">
                  <Bot size={19} strokeWidth={1.75} className="text-[#F3DC9B]" />
                  <span className="absolute -bottom-0.5 -right-0.5 flex h-2.5 w-2.5">
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400 ring-2 ring-[#172554]" />
                  </span>
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-[13.5px] font-extrabold tracking-tight text-white truncate">
                      CampusFix AI
                    </h3>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#FDF8EC]/15 border border-[#D4AF37]/50 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-[#F3DC9B] shrink-0">
                      <Sparkles size={9} />
                      Concierge
                    </span>
                  </div>
                  <p className="text-[10.5px] text-slate-200/90 font-medium truncate mt-0.5">
                    {sessionUser
                      ? "Photo-to-Ticket Assistant · Ready"
                      : "Campus Guide & Ticket Intake"}
                  </p>
                </div>
              </div>

              <div className="relative flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsExpanded((prev) => !prev)}
                  title={isExpanded ? "Compact View" : "Expand View"}
                  aria-label={isExpanded ? "Compact View" : "Expand View"}
                  className="hidden sm:flex w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-slate-100 items-center justify-center transition cursor-pointer"
                >
                  {isExpanded ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
                </button>

                <button
                  type="button"
                  onClick={handleReset}
                  title="Start New Conversation"
                  aria-label="Reset Chat"
                  className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-slate-100 flex items-center justify-center transition cursor-pointer group"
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
                  className="w-8 h-8 rounded-xl bg-white/10 hover:bg-rose-500/30 border border-white/15 hover:border-rose-300/40 text-slate-100 flex items-center justify-center transition cursor-pointer"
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
          </motion.section>
        )}
      </AnimatePresence>

      {/* Homepage-Only 3-Second Proactive AI Greeting Card */}
      {isHomeRoute && (
        <AnimatePresence>
          {shouldShowGreeting && (
            <AiHomeGreetingCard
              isActive={shouldShowGreeting}
              onOpenAi={handleOpenAiFromGreeting}
              onDismiss={handleDismissGreeting}
            />
          )}
        </AnimatePresence>
      )}

      {/* Always-Eye-Catching Kinetic Royal Sapphire & Champagne-Gold Orb Launcher */}
      <AiOrbLauncher
        isOpen={isOpen}
        compactMode={isDashboardRoute}
        showPublicPill={showPublicPill}
        onToggle={handleToggleLauncher}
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

  const isHomeRoute = pathname === "/";
  const isDashboardRoute =
    pathname === "/dashboard" || Boolean(pathname?.startsWith("/dashboard/"));

  return (
    <FloatingAiWidgetContent
      isHomeRoute={isHomeRoute}
      isDashboardRoute={isDashboardRoute}
    />
  );
}

export default function FloatingAiWidget() {
  return (
    <Suspense fallback={null}>
      <FloatingAiWidgetRouteGate />
    </Suspense>
  );
}
