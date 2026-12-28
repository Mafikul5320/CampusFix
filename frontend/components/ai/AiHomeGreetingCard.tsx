"use client";

import { FocusEvent, useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Camera, X } from "lucide-react";

const AUTO_DISMISS_MS = 12_000;

interface AiHomeGreetingCardProps {
  isActive: boolean;
  onOpenAi: () => void;
  onDismiss: () => void;
}

export default function AiHomeGreetingCard({
  isActive,
  onOpenAi,
  onDismiss,
}: AiHomeGreetingCardProps) {
  const prefersReduced = useReducedMotion();
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const remainingMsRef = useRef<number>(AUTO_DISMISS_MS);
  const onDismissRef = useRef(onDismiss);

  useEffect(() => {
    onDismissRef.current = onDismiss;
  }, [onDismiss]);

  const isPaused = isHovered || isFocused;

  useEffect(() => {
    if (!isActive || isPaused) {
      return;
    }

    const delay = Math.max(remainingMsRef.current, 0);
    if (delay === 0) {
      const immediateTimer = window.setTimeout(() => {
        onDismissRef.current();
      }, 0);
      return () => window.clearTimeout(immediateTimer);
    }

    const startedAt = Date.now();
    const timer = window.setTimeout(() => {
      remainingMsRef.current = 0;
      onDismissRef.current();
    }, delay);

    return () => {
      window.clearTimeout(timer);
      const elapsed = Date.now() - startedAt;
      remainingMsRef.current = Math.max(0, remainingMsRef.current - elapsed);
    };
  }, [isActive, isPaused]);

  const handleFocus = useCallback(() => {
    setIsFocused(true);
  }, []);

  const handleBlur = useCallback((event: FocusEvent<HTMLElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setIsFocused(false);
    }
  }, []);

  return (
    <motion.aside
      aria-label="CampusFix AI Concierge Greeting"
      initial={
        prefersReduced
          ? { opacity: 0 }
          : { opacity: 0, y: 18, scale: 0.92 }
      }
      animate={
        prefersReduced
          ? { opacity: 1 }
          : { opacity: 1, y: 0, scale: 1 }
      }
      exit={
        prefersReduced
          ? { opacity: 0 }
          : { opacity: 0, y: 10, scale: 0.95 }
      }
      transition={
        prefersReduced
          ? { duration: 0.15 }
          : { type: "spring", stiffness: 320, damping: 24 }
      }
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={handleFocus}
      onBlur={handleBlur}
      className="fixed bottom-[98px] right-4 sm:right-6 z-50 w-[300px] sm:w-[325px] max-w-[calc(100vw-2rem)] origin-bottom-right"
    >
      <div className="relative bg-white/92 backdrop-blur-xl rounded-2xl border border-[#E5C97B]/70 shadow-[0_20px_48px_-14px_rgba(30,58,138,0.22),0_4px_12px_-2px_rgba(15,23,42,0.06),inset_0_1px_0_rgba(255,255,255,1)] p-4">
        {/* Subtle Architectural Top-Right Sapphire & Champagne Sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-2xl overflow-hidden"
        >
          <div className="absolute -top-10 -right-10 w-36 h-36 rounded-full bg-[radial-gradient(circle,rgba(229,201,123,0.24)_0%,rgba(30,64,175,0.07)_55%,transparent_75%)]" />
        </div>

        {/* Crisp Pointer Arrow Pointing to the AI Orb */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-[7px] right-[22px] w-3.5 h-3.5 rotate-45 bg-white/95 border-r border-b border-[#E5C97B]/70 rounded-br-[3px] shadow-[2px_2px_6px_rgba(30,58,138,0.08)]"
        />

        <div className="relative space-y-2.5">
          {/* Top Row: Live Status + Micro-Badge + Dismiss */}
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2">
              <span className="relative flex h-2 w-2" aria-hidden="true">
                {!prefersReduced && (
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                )}
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span className="text-[10px] font-bold tracking-[0.12em] text-[#1E3A8A] uppercase">
                CampusFix AI
              </span>
            </div>

            <button
              type="button"
              onClick={onDismiss}
              aria-label="Dismiss greeting"
              className="w-6 h-6 -mr-1 -mt-0.5 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100/80 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" strokeWidth={2} />
            </button>
          </div>

          {/* Headline & Subcopy */}
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-slate-900 tracking-tight">
              Need to report a campus issue?
            </h3>
            <p className="text-xs leading-relaxed text-slate-600">
              Snap a photo or describe the problem — I&apos;ll auto-fill and
              submit your ticket in seconds.
            </p>
          </div>

          {/* Bottom CTA Row */}
          <div className="pt-1 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onOpenAi}
              className="bg-gradient-to-r from-[#1E40AF] to-[#1E3A8A] text-white text-xs font-semibold px-3.5 py-2 rounded-xl shadow-sm hover:brightness-110 transition-all flex items-center gap-1.5 group cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5" strokeWidth={2} />
              <span>Report with AI</span>
              <ArrowRight
                className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform"
                strokeWidth={2}
              />
            </button>

            <button
              type="button"
              onClick={onDismiss}
              className="text-xs font-medium text-slate-400 hover:text-slate-600 transition-colors px-2 py-1.5 rounded-lg cursor-pointer"
            >
              Not now
            </button>
          </div>
        </div>
      </div>
    </motion.aside>
  );
}
