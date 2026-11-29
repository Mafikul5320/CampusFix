"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, AlertCircle } from "lucide-react";

interface AuthSelectProps {
  id: string;
  label: string;
  placeholder?: string;
  value: string;
  options: readonly string[];
  onChange: (value: string) => void;
  icon: React.ReactNode;
  disabled?: boolean;
  error?: string;
  allowEmpty?: boolean;
}

export default function AuthSelect({
  id,
  label,
  placeholder,
  value,
  options,
  onChange,
  icon,
  disabled = false,
  error,
  allowEmpty = false,
}: AuthSelectProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const displayText = value || placeholder || "Select option";

  return (
    <div ref={containerRef} className="relative">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>

      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`w-full bg-white border-0 border-b ${
          open ? "border-indigo-600" : "border-slate-200"
        } py-3 pl-8 pr-7 text-[15px] text-left outline-none transition flex items-center justify-between cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed`}
      >
        <span className="pointer-events-none absolute left-0 text-slate-500 flex items-center">
          {icon}
        </span>
        <span className={`truncate ${value ? "text-slate-900" : "text-slate-400"}`}>
          {displayText}
        </span>
        <ChevronDown
          size={15}
          className={`absolute right-0 text-slate-400 transition-transform duration-200 ${
            open ? "rotate-180 text-indigo-600" : ""
          }`}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-labelledby={id}
          className="absolute left-0 right-0 top-full mt-1.5 z-50 bg-white border border-slate-200 rounded-xl shadow-[0_20px_45px_-15px_rgba(15,23,42,0.22)] py-1.5 max-h-56 overflow-y-auto"
        >
          {allowEmpty && placeholder && (
            <li>
              <button
                type="button"
                role="option"
                aria-selected={value === ""}
                onClick={() => {
                  onChange("");
                  setOpen(false);
                }}
                className={`w-full px-3.5 py-2 text-left text-sm flex items-center justify-between transition cursor-pointer ${
                  value === ""
                    ? "bg-indigo-50 text-indigo-700 font-semibold"
                    : "bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <span>{placeholder}</span>
                {value === "" && <Check size={14} className="text-indigo-600" />}
              </button>
            </li>
          )}

          {options.map((opt) => {
            const isSelected = value === opt;
            return (
              <li key={opt}>
                <button
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onChange(opt);
                    setOpen(false);
                  }}
                  className={`w-full px-3.5 py-2 text-left text-sm flex items-center justify-between transition cursor-pointer ${
                    isSelected
                      ? "bg-indigo-50 text-indigo-700 font-semibold"
                      : "bg-white text-slate-800 hover:bg-indigo-50/70 hover:text-indigo-700"
                  }`}
                >
                  <span>{opt}</span>
                  {isSelected && <Check size={14} className="text-indigo-600" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {error && (
        <p className="mt-1.5 text-xs font-medium text-rose-500 flex items-center gap-1">
          <AlertCircle size={12} className="shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}
