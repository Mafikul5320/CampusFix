"use client";

import { ChangeEvent, FormEvent, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Briefcase,
  Building2,
  Camera,
  Eye,
  EyeOff,
  Hash,
  Loader2,
  Lock,
  Mail,
  Phone,
  Trash2,
  User,
} from "lucide-react";
import { toast } from "sonner";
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
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [selectedFileName, setSelectedFileName] = useState("");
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

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      toast.error("Please select a JPG, PNG, or WEBP image.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Profile photo must be 5MB or smaller.");
      e.target.value = "";
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setAvatarFile(file);
    setSelectedFileName(file.name);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleRemoveAvatar = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setAvatarFile(null);
    setPreviewUrl(null);
    setSelectedFileName("");
    if (avatarInputRef.current) {
      avatarInputRef.current.value = "";
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const parsed = registerSchema.safeParse(formData);
    if (!parsed.success) {
      setFieldErrors(extractZodFieldErrors(parsed.error));
      return;
    }

    setFieldErrors({});
    registerMutation.mutate({
      ...parsed.data,
      avatarFile,
    });
  };

  return (
    <div>
      <div className="mb-7">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Create <span className="text-[#1E3A8A]">Account</span>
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
            placeholder="Full Name (e.g., Rafiqul Islam)"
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
            placeholder="Campus Email Address"
            value={formData.email}
            onChange={(e) => updateField("email", e.target.value)}
            disabled={registerMutation.isPending}
            className={AUTH_INPUT_BASE}
          />
        </AuthField>

        {/* Modern Circular Avatar Uploader */}
        <div className="rounded-2xl border border-slate-200/90 bg-slate-50/70 p-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <label
              htmlFor="reg-avatar"
              className="relative shrink-0 cursor-pointer group"
              title="Upload profile photo"
            >
              <div className="w-14 h-14 rounded-full bg-white border-2 border-blue-100 shadow-sm overflow-hidden flex items-center justify-center text-slate-400 group-hover:border-[#1E3A8A] transition-colors">
                {previewUrl ? (
                  <Image
                    src={previewUrl}
                    alt="Selected profile"
                    width={56}
                    height={56}
                    unoptimized
                    className="w-14 h-14 object-cover"
                  />
                ) : (
                  <User size={22} className="text-slate-400" />
                )}
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full btn-primary text-white border-2 border-white flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
                <Camera size={11} />
              </span>
            </label>

            <input
              ref={avatarInputRef}
              id="reg-avatar"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              disabled={registerMutation.isPending}
              className="sr-only"
            />

            <div className="min-w-0">
              <label
                htmlFor="reg-avatar"
                className="block text-xs sm:text-sm font-bold text-slate-800 hover:text-[#1E3A8A] transition cursor-pointer truncate"
              >
                Upload profile photo (Optional)
              </label>
              <p className="text-[11px] text-slate-400 truncate mt-0.5">
                {selectedFileName
                  ? selectedFileName
                  : "JPG, PNG or WEBP · Max 5MB"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {previewUrl ? (
              <button
                type="button"
                onClick={handleRemoveAvatar}
                disabled={registerMutation.isPending}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-rose-200 bg-white hover:bg-rose-50 text-rose-600 text-[11px] font-bold transition cursor-pointer"
              >
                <Trash2 size={12} />
                Remove
              </button>
            ) : (
              <label
                htmlFor="reg-avatar"
                className="btn-secondary px-3 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer"
              >
                Browse
              </label>
            )}
          </div>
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
              placeholder="e.g., 41250102654"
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
            placeholder="Password (min 8 characters)"
            value={formData.password}
            onChange={(e) => updateField("password", e.target.value)}
            disabled={registerMutation.isPending}
            className={`${AUTH_INPUT_BASE} pr-9`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-0 text-slate-400 hover:text-[#1E3A8A] transition cursor-pointer"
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
          className="font-bold text-[#1E3A8A] hover:text-[#172554] hover:underline transition"
        >
          Login
        </Link>
      </p>
    </div>
  );
}
