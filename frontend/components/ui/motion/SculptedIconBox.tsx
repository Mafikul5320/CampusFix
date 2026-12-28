"use client";

import { ReactNode } from "react";

export type SculptedIconTone =
  | "sapphire"
  | "gold"
  | "emerald"
  | "amber"
  | "rose"
  | "teal"
  | "slate";

interface SculptedIconBoxProps {
  children: ReactNode;
  tone?: SculptedIconTone;
  size?: "sm" | "md" | "lg";
  shape?: "squircle" | "circle";
  className?: string;
}

const TONE_MAP: Record<SculptedIconTone, string> = {
  sapphire:
    "bg-blue-50/85 border-blue-100/90 text-[#1E3A8A] ring-1 ring-inset ring-white/85",
  gold:
    "bg-[#FDF8EC] border-[#EBD8A7] text-[#8A6518] ring-1 ring-inset ring-white/90",
  emerald:
    "bg-emerald-50/85 border-emerald-200/80 text-emerald-700 ring-1 ring-inset ring-white/85",
  amber:
    "bg-amber-50/85 border-amber-200/80 text-amber-700 ring-1 ring-inset ring-white/85",
  rose:
    "bg-rose-50/85 border-rose-200/80 text-rose-600 ring-1 ring-inset ring-white/85",
  teal:
    "bg-teal-50/85 border-teal-200/80 text-teal-700 ring-1 ring-inset ring-white/85",
  slate:
    "bg-slate-100/90 border-slate-200/90 text-slate-700 ring-1 ring-inset ring-white/85",
};

const SIZE_MAP: Record<"sm" | "md" | "lg", string> = {
  sm: "w-9 h-9",
  md: "w-11 h-11",
  lg: "w-12 h-12",
};

export default function SculptedIconBox({
  children,
  tone = "sapphire",
  size = "md",
  shape = "squircle",
  className = "",
}: SculptedIconBoxProps) {
  const radius =
    shape === "circle" ? "rounded-full" : size === "lg" ? "rounded-2xl" : "rounded-xl";

  return (
    <div
      className={`inline-flex items-center justify-center border shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-2 shrink-0 ${SIZE_MAP[size]} ${radius} ${TONE_MAP[tone]} ${className}`}
    >
      {children}
    </div>
  );
}
