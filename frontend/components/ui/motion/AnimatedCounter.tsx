"use client";

import { useEffect, useState } from "react";
import { useMotionValue, useReducedMotion, useSpring } from "framer-motion";

interface AnimatedCounterProps {
  value: number | string;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  className?: string;
}

function formatNumber(num: number, decimals: number): string {
  if (decimals > 0) {
    return num.toFixed(decimals);
  }
  return Math.round(num).toLocaleString();
}

export default function AnimatedCounter({
  value,
  prefix = "",
  suffix = "",
  decimals = 0,
  className = "",
}: AnimatedCounterProps) {
  const prefersReduced = useReducedMotion();
  const numericValue = typeof value === "number" ? value : Number(value);
  const isNumeric =
    typeof value === "number" ||
    (typeof value === "string" && value.trim() !== "" && !Number.isNaN(numericValue));

  const target = isNumeric ? numericValue : 0;
  const [displayText, setDisplayText] = useState<string>(() =>
    isNumeric ? formatNumber(target, decimals) : String(value)
  );

  const motionValue = useMotionValue(target);
  const spring = useSpring(motionValue, {
    stiffness: 130,
    damping: 24,
    mass: 0.75,
  });

  useEffect(() => {
    if (!isNumeric) {
      setDisplayText(String(value));
      return;
    }

    if (prefersReduced) {
      setDisplayText(formatNumber(target, decimals));
      return;
    }

    motionValue.set(0);
    const frameId = requestAnimationFrame(() => {
      motionValue.set(target);
    });

    const unsubscribe = spring.on("change", (latest) => {
      setDisplayText(formatNumber(latest, decimals));
    });

    return () => {
      cancelAnimationFrame(frameId);
      unsubscribe();
    };
  }, [isNumeric, value, target, decimals, prefersReduced, motionValue, spring]);

  if (!isNumeric) {
    return <span className={`tabular-nums ${className}`}>{String(value)}</span>;
  }

  return (
    <span className={`tabular-nums ${className}`}>
      {prefix}
      {displayText}
      {suffix}
    </span>
  );
}
