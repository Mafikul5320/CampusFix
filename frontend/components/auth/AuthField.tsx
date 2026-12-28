import { AlertCircle } from "lucide-react";

export const AUTH_INPUT_BASE =
  "w-full bg-transparent border-0 border-b border-slate-200 py-3 pl-8 pr-4 text-[15px] text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-[#1E3A8A] focus:ring-4 focus:ring-blue-900/10 rounded-t-md disabled:opacity-60";

interface AuthFieldProps {
  id: string;
  label?: string;
  error?: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}

export function AuthField({
  id,
  label,
  error,
  icon,
  children,
}: AuthFieldProps) {
  return (
    <div>
      {label && (
        <label htmlFor={id} className="sr-only">
          {label}
        </label>
      )}

      <div className="relative flex items-center">
        <span className="pointer-events-none absolute left-0 text-slate-500 flex items-center">
          {icon}
        </span>
        {children}
      </div>

      {error && (
        <p className="mt-1.5 text-xs font-medium text-rose-500 flex items-center gap-1">
          <AlertCircle size={12} className="shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

export function AuthErrorAlert({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs sm:text-sm text-rose-700 flex items-start gap-2.5"
    >
      <AlertCircle size={16} className="text-rose-500 shrink-0 mt-0.5" />
      <span>{message}</span>
    </div>
  );
}
