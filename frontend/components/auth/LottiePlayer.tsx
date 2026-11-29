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
    const controller = new AbortController();

    fetch(animationPath, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load animation");
        return res.json() as Promise<Record<string, unknown>>;
      })
      .then((data) => {
        setAnimationData(data);
      })
      .catch(() => {
        // Ignore abort or fetch errors
      });

    return () => controller.abort();
  }, [animationPath]);

  if (!animationData) {
    return (
      <div
        className={`${className} rounded-2xl bg-white/50 animate-pulse flex items-center justify-center`}
        aria-hidden="true"
      >
        <div className="w-10 h-10 rounded-full border-2 border-indigo-200 border-t-indigo-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className={className}>
      <Lottie src={animationData} loop autoplay className="w-full h-full" />
    </div>
  );
}
