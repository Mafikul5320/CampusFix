"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import {
  AUTH_INPUT_BASE,
  AuthErrorAlert,
  AuthField,
} from "@/components/auth/AuthField";
import SocialAuthButtons from "@/components/auth/SocialAuthButtons";
import { useLoginMutation } from "@/hooks/useAuth";
import {
  extractZodFieldErrors,
  LoginFormValues,
  loginSchema,
} from "@/lib/validations/auth.schema";

type FieldErrors = Partial<Record<keyof LoginFormValues, string>>;

export default function LoginForm() {
  const [formData, setFormData] = useState<LoginFormValues>({
    email: "",
    password: "",
  });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const loginMutation = useLoginMutation();

  const updateField = (field: keyof LoginFormValues, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const parsed = loginSchema.safeParse(formData);
    if (!parsed.success) {
      setFieldErrors(extractZodFieldErrors(parsed.error));
      return;
    }

    setFieldErrors({});
    loginMutation.mutate(parsed.data);
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Welcome <span className="text-gradient-dark">Back</span>
        </h1>
        <p className="text-sm text-slate-500 mt-2">
          Sign in to report campus issues and track progress in real time.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {loginMutation.isError && (
          <AuthErrorAlert message={loginMutation.error.message} />
        )}

        <AuthField
          id="login-email"
          label="Email Address"
          error={fieldErrors.email}
          icon={<Mail size={16} />}
        >
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="Enter Your Email"
            value={formData.email}
            onChange={(e) => updateField("email", e.target.value)}
            disabled={loginMutation.isPending}
            className={AUTH_INPUT_BASE}
          />
        </AuthField>

        <AuthField
          id="login-password"
          label="Password"
          error={fieldErrors.password}
          icon={<Lock size={16} />}
        >
          <input
            id="login-password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Enter Password"
            value={formData.password}
            onChange={(e) => updateField("password", e.target.value)}
            disabled={loginMutation.isPending}
            className={`${AUTH_INPUT_BASE} pr-9`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-0 text-slate-400 hover:text-indigo-600 transition cursor-pointer"
          >
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </AuthField>

        <label className="inline-flex items-center gap-2.5 text-sm font-medium text-slate-600 cursor-pointer select-none pt-1">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="w-4 h-4 rounded border-slate-300 accent-indigo-600 cursor-pointer"
          />
          Remember me
        </label>

        <button
          type="submit"
          disabled={loginMutation.isPending}
          className="btn-primary w-full py-3.5 px-6 rounded-full font-bold text-sm sm:text-base text-white inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed mt-2"
        >
          {loginMutation.isPending ? (
            <>
              <Loader2 size={17} className="animate-spin" />
              Signing in...
            </>
          ) : (
            "Log In"
          )}
        </button>
      </form>

      <SocialAuthButtons />

      <p className="mt-7 text-center text-sm text-slate-500">
        Don&apos;t have an account?{" "}
        <Link
          href="/register"
          className="font-bold text-indigo-600 hover:text-indigo-700 hover:underline transition"
        >
          Create One
        </Link>
      </p>
    </div>
  );
}
