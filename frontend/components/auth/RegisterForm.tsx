"use client";

import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Briefcase,
  Building2,
  Eye,
  EyeOff,
  Hash,
  Image as ImageIcon,
  Loader2,
  Lock,
  Mail,
  Phone,
  User,
} from "lucide-react";
import {
  AUTH_INPUT_BASE,
  AuthErrorAlert,
  AuthField,
} from "@/components/auth/AuthField";
import AuthSelect from "@/components/auth/AuthSelect";
import SocialAuthButtons from "@/components/auth/SocialAuthButtons";
import { useRegisterMutation } from "@/hooks/useAuth";
import {
  DEPARTMENT_OPTIONS,
  DESIGNATION_OPTIONS,
  extractZodFieldErrors,
  RegisterFormValues,
  registerSchema,
} from "@/lib/validations/auth.schema";

type FieldErrors = Partial<Record<keyof RegisterFormValues, string>>;

export default function RegisterForm() {
  const [formData, setFormData] = useState<RegisterFormValues>({
    name: "",
    universityId: "",
    department: "",
    designation: "Student",
    phone: "",
    email: "",
    password: "",
  });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [showPassword, setShowPassword] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState("No file chosen");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const registerMutation = useRegisterMutation();

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const updateField = <K extends keyof RegisterFormValues>(
    field: K,
    value: RegisterFormValues[K]
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFileName(file.name);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const parsed = registerSchema.safeParse(formData);
    if (!parsed.success) {
      setFieldErrors(extractZodFieldErrors(parsed.error));
      return;
    }

    setFieldErrors({});
    registerMutation.mutate(parsed.data);
  };

  return (
    <div>
      <div className="mb-7">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Create <span className="text-gradient-dark">Account</span>
        </h1>
        <p className="text-sm text-slate-500 mt-2">
          Join CampusFix to report facility issues and collaborate with staff.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {registerMutation.isError && (
          <AuthErrorAlert message={registerMutation.error.message} />
        )}

        <AuthField
          id="reg-name"
          label="Full Name"
          error={fieldErrors.name}
          icon={<User size={16} />}
        >
          <input
            id="reg-name"
            type="text"
            autoComplete="name"
            placeholder="Your Name"
            value={formData.name}
            onChange={(e) => updateField("name", e.target.value)}
            disabled={registerMutation.isPending}
            className={AUTH_INPUT_BASE}
          />
        </AuthField>

        <AuthField
          id="reg-email"
          label="Email Address"
          error={fieldErrors.email}
          icon={<Mail size={16} />}
        >
          <input
            id="reg-email"
            type="email"
            autoComplete="email"
            placeholder="Enter Your Email"
            value={formData.email}
            onChange={(e) => updateField("email", e.target.value)}
            disabled={registerMutation.isPending}
            className={AUTH_INPUT_BASE}
          />
        </AuthField>

        {/* Optional avatar file picker */}
        <div className="border-b border-slate-200 py-2.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <label
              htmlFor="reg-avatar"
              className="shrink-0 px-3.5 py-1.5 rounded-full bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-bold cursor-pointer transition"
            >
              Choose file
            </label>
            <input
              id="reg-avatar"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="sr-only"
            />
            <span className="text-xs sm:text-sm text-slate-400 truncate">
              {selectedFileName}
            </span>
          </div>

          <span className="shrink-0 w-9 h-9 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 overflow-hidden">
            {previewUrl ? (
              <Image
                src={previewUrl}
                alt="Selected profile"
                width={36}
                height={36}
                unoptimized
                className="w-9 h-9 object-cover"
              />
            ) : (
              <ImageIcon size={15} />
            )}
          </span>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <AuthField
            id="reg-university-id"
            label="University ID"
            error={fieldErrors.universityId}
            icon={<Hash size={15} />}
          >
            <input
              id="reg-university-id"
              type="text"
              placeholder="ID (e.g. STU-2025-001)"
              value={formData.universityId ?? ""}
              onChange={(e) => updateField("universityId", e.target.value)}
              disabled={registerMutation.isPending}
              className={AUTH_INPUT_BASE}
            />
          </AuthField>

          <AuthField
            id="reg-phone"
            label="Phone"
            error={fieldErrors.phone}
            icon={<Phone size={15} />}
          >
            <input
              id="reg-phone"
              type="tel"
              autoComplete="tel"
              placeholder="Phone (Optional)"
              value={formData.phone ?? ""}
              onChange={(e) => updateField("phone", e.target.value)}
              disabled={registerMutation.isPending}
              className={AUTH_INPUT_BASE}
            />
          </AuthField>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <AuthSelect
            id="reg-department"
            label="Department"
            placeholder="Department (Optional)"
            value={formData.department ?? ""}
            options={DEPARTMENT_OPTIONS}
            allowEmpty
            onChange={(val) => updateField("department", val)}
            disabled={registerMutation.isPending}
            error={fieldErrors.department}
            icon={<Building2 size={15} />}
          />

          <AuthSelect
            id="reg-designation"
            label="Designation"
            value={formData.designation ?? "Student"}
            options={DESIGNATION_OPTIONS}
            onChange={(val) =>
              updateField(
                "designation",
                val as RegisterFormValues["designation"]
              )
            }
            disabled={registerMutation.isPending}
            error={fieldErrors.designation}
            icon={<Briefcase size={15} />}
          />
        </div>

        <AuthField
          id="reg-password"
          label="Password"
          error={fieldErrors.password}
          icon={<Lock size={16} />}
        >
          <input
            id="reg-password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Enter Password"
            value={formData.password}
            onChange={(e) => updateField("password", e.target.value)}
            disabled={registerMutation.isPending}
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

        <button
          type="submit"
          disabled={registerMutation.isPending}
          className="btn-primary w-full py-3.5 px-6 rounded-full font-bold text-sm sm:text-base text-white inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed mt-3"
        >
          {registerMutation.isPending ? (
            <>
              <Loader2 size={17} className="animate-spin" />
              Creating account...
            </>
          ) : (
            "Register"
          )}
        </button>
      </form>

      <SocialAuthButtons />

      <p className="mt-7 text-center text-sm text-slate-500">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-bold text-indigo-600 hover:text-indigo-700 hover:underline transition"
        >
          Login
        </Link>
      </p>
    </div>
  );
}
