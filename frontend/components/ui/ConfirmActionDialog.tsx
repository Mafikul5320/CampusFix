"use client";

import { useEffect } from "react";
import { AlertTriangle, CheckCircle2, Loader2, ShieldAlert, X } from "lucide-react";
import MotionModal from "@/components/ui/motion/MotionModal";

export type ConfirmDialogVariant = "danger" | "warning" | "primary";

interface ConfirmActionDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: ConfirmDialogVariant;
  isPending?: boolean;
}

const VARIANT_STYLES: Record<
  ConfirmDialogVariant,
  {
    iconBg: string;
    iconColor: string;
    confirmBtn: string;
  }
> = {
  danger: {
    iconBg: "bg-rose-50 border-rose-200",
    iconColor: "text-rose-600",
    confirmBtn: "bg-rose-600 hover:bg-rose-700 text-white shadow-xs",
  },
  warning: {
    iconBg: "bg-amber-50 border-amber-200",
    iconColor: "text-amber-600",
    confirmBtn: "bg-amber-600 hover:bg-amber-700 text-white shadow-xs",
  },
  primary: {
    iconBg: "bg-blue-50 border-blue-200",
    iconColor: "text-[#1E3A8A]",
    confirmBtn: "btn-primary text-white",
  },
};

export function ConfirmActionDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "warning",
  isPending = false,
}: ConfirmActionDialogProps) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isPending) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isPending, onClose]);

  const styles = VARIANT_STYLES[variant];
  const Icon =
    variant === "danger"
      ? ShieldAlert
      : variant === "primary"
        ? CheckCircle2
        : AlertTriangle;

  return (
    <MotionModal
      isOpen={isOpen}
      onClose={() => {
        if (!isPending) onClose();
      }}
      maxWidthClass="max-w-md"
      zIndexClass="z-[70]"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-action-title"
        aria-describedby="confirm-action-description"
        className="w-full max-w-md rounded-3xl bg-white border border-slate-200/90 shadow-2xl overflow-hidden"
      >
        <div className="px-6 pt-6 pb-5">
          <div className="flex items-start justify-between gap-3">
            <div
              className={`w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0 ${styles.iconBg}`}
            >
              <Icon size={20} className={styles.iconColor} />
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              aria-label="Close confirmation dialog"
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors disabled:opacity-50"
            >
              <X size={18} />
            </button>
          </div>

          <h3
            id="confirm-action-title"
            className="mt-4 text-lg font-extrabold text-slate-900 tracking-tight"
          >
            {title}
          </h3>
          <p
            id="confirm-action-description"
            className="mt-1.5 text-sm text-slate-600 leading-relaxed"
          >
            {description}
          </p>
        </div>

        <div className="px-6 py-4 bg-slate-50/90 border-t border-slate-100 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-bold hover:bg-slate-100 transition-colors disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isPending}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-all disabled:opacity-60 ${styles.confirmBtn}`}
          >
            {isPending && <Loader2 size={14} className="animate-spin" />}
            {confirmLabel}
          </button>
        </div>
      </div>
    </MotionModal>
  );
}
