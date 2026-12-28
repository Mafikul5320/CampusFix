"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import type { LottieProps } from "lottie-react";

const Lottie = dynamic<LottieProps>(
  () => import("lottie-react").then((mod) => ({ default: mod.Lottie })),
  { ssr: false }
);

interface LottiePlayerProps {
  animationPath: string;
  className?: string;
}

export default function LottiePlayer({
  animationPath,
  className = "w-full max-w-[420px] h-[380px] mx-auto",
}: LottiePlayerProps) {
  const [animationData, setAnimationData] = useState<Record<string, unknown> | null>(null);

  useEffect(() => {
    let isCancelled = false;

    const loadAnimation = async () => {
      try {
        const res = await fetch(animationPath);
        if (!res.ok) return;
        const data = (await res.json()) as Record<string, unknown>;
        if (!isCancelled) {
          setAnimationData(data);
        }
      } catch {
        // Ignore network errors for decorative auth animation
      }
    };

    void loadAnimation();
    return () => {
      isCancelled = true;
    };
  }, [animationPath]);

  if (!animationData) {
    return (
      <div
        className={`${className} rounded-2xl bg-white/50 animate-pulse flex items-center justify-center`}
        aria-hidden="true"
      >
        <div className="w-10 h-10 rounded-full border-2 border-blue-100 border-t-[#1E3A8A] animate-spin" />
      </div>
    );
  }

  return (
    <div className={className}>
      <Lottie src={animationData} loop autoplay className="w-full h-full" />
    </div>
  );
}
