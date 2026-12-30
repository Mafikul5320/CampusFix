"use client";

import { ChangeEvent, FormEvent, useState } from "react";
import Image from "next/image";
import {
  Briefcase,
  Building2,
  Camera,
  CheckCircle2,
  Hash,
  Layers,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Plus,
  Save,
  ShieldCheck,
  Ticket,
  User,
} from "lucide-react";
import { useUploadImagesMutation } from "@/hooks/useAdmin";
import { useUpdateProfileMutation } from "@/hooks/useAuth";
import { useTicketsQuery } from "@/hooks/useTickets";
import {
  DEPARTMENT_OPTIONS,
  DESIGNATION_OPTIONS,
  extractZodFieldErrors,
  UpdateProfileFormValues,
  updateProfileSchema,
} from "@/lib/validations/auth.schema";
import { IAuthUser } from "@/types/auth";

interface ProfileViewProps {
  user: IAuthUser;
  onOpenReportModal: () => void;
  onViewTickets: () => void;
}

type FieldErrors = Partial<Record<keyof UpdateProfileFormValues, string>>;

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export default function ProfileView({
  user,
  onOpenReportModal,
  onViewTickets,
}: ProfileViewProps) {
  const formResetKey = [
    user.id,
    user.name,
    user.universityId ?? "",
    user.department ?? "",
    user.designation ?? "",
    user.building ?? "",
    user.floor ?? "",
    user.phone ?? "",
  ].join("|");

  return (
    <ProfileViewContent
      key={formResetKey}
      user={user}
      onOpenReportModal={onOpenReportModal}
      onViewTickets={onViewTickets}
    />
  );
}

function ProfileViewContent({
  user,
  onOpenReportModal,
  onViewTickets,
}: ProfileViewProps) {
  const [formData, setFormData] = useState<UpdateProfileFormValues>({
    name: user.name,
    universityId: user.universityId ?? "",
    department: user.department ?? "",
    designation: user.designation ?? "Student",
    building: user.building ?? "",
    floor: user.floor ?? "",
    phone: user.phone ?? "",
  });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  const updateProfileMutation = useUpdateProfileMutation();
  const uploadMutation = useUploadImagesMutation();
  const ticketsQuery = useTicketsQuery({
    scope: user.role === "STAFF" ? "all" : undefined,
    limit: 100,
  });

  const tickets = ticketsQuery.data?.tickets ?? [];
  const activeCount = tickets.filter(
    (t) =>
      t.status === "OPEN" ||
      t.status === "ASSIGNED" ||
      t.status === "IN_PROGRESS" ||
      t.status === "REOPENED"
  ).length;
  const resolvedCount = tickets.filter(
    (t) => t.status === "RESOLVED" || t.status === "CLOSED"
  ).length;

  const updateField = <K extends keyof UpdateProfileFormValues>(
    field: K,
    value: UpdateProfileFormValues[K]
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleAvatarUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    try {
      const urls = await uploadMutation.mutateAsync([file]);
      if (urls[0]) {
        await updateProfileMutation.mutateAsync({ image: urls[0] });
      }
    } catch {
      // Handled via mutation toasts
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const parsed = updateProfileSchema.safeParse(formData);
    if (!parsed.success) {
      setFieldErrors(extractZodFieldErrors(parsed.error));
      return;
    }

    setFieldErrors({});
    updateProfileMutation.mutate({
      name: parsed.data.name,
      universityId: parsed.data.universityId,
      department: parsed.data.department,
      designation: parsed.data.designation,
      building: parsed.data.building,
      floor: parsed.data.floor,
      phone: parsed.data.phone,
    });
  };

  const isBusy = updateProfileMutation.isPending || uploadMutation.isPending;

  return (
    <section className="space-y-6 animate-view">
      {/* Hero Profile Cover Card */}
      <div className="dash-card overflow-hidden">
        <div className="relative h-32 sm:h-36 bg-gradient-to-br from-[#1E40AF] via-[#1E3A8A] to-[#172554] overflow-hidden">
          <div className="grid-pattern absolute inset-0 opacity-60" />
          <div className="grid-pattern absolute inset-0 opacity-35 pointer-events-none" />
        </div>

        <div className="px-6 pb-6 sm:px-8 sm:pb-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-12 relative z-10">
            <div className="flex flex-col sm:flex-row sm:items-end gap-4">
              {/* Avatar with Upload Overlay */}
              <div className="relative w-24 h-24 rounded-2xl border-4 border-white shadow-xl bg-white overflow-hidden shrink-0">
                {user.image ? (
                  <Image
                    src={user.image}
                    alt={user.name}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full btn-primary text-white text-2xl font-extrabold flex items-center justify-center">
                    {getInitials(user.name)}
                  </div>
                )}

                <label
                  htmlFor="profile-avatar-upload"
                  title="Change profile photo"
                  className="absolute bottom-1 right-1 w-7 h-7 rounded-lg bg-[#1E3A8A]/90 hover:bg-[#172554] text-white flex items-center justify-center cursor-pointer transition shadow-sm"
                >
                  {uploadMutation.isPending ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : (
                    <Camera size={13} />
                  )}
                  <input
                    id="profile-avatar-upload"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleAvatarUpload}
                    disabled={isBusy}
                    className="sr-only"
                  />
                </label>
              </div>

              <div className="pt-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                    {user.name}
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-[#FDF8EC] text-[#8A6518] border border-[#EBD8A7]">
                    {user.role}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
                  {user.email}
                  {user.department ? ` · ${user.department}` : ""}
                  {user.designation ? ` (${user.designation})` : ""}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3.5 py-1.5 rounded-full self-start sm:self-end">
              <CheckCircle2 size={14} />
              Active Account
            </div>
          </div>
        </div>
      </div>

      {/* Main 2-Column Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 7 Cols: Edit Profile Form */}
        <div className="lg:col-span-7 dash-card p-6 sm:p-8">
          <div className="mb-6 pb-4 border-b border-slate-100">
            <h3 className="text-lg font-extrabold text-slate-900">
              Personal &amp; Campus Information
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Keep your campus profile up to date for faster ticket routing
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-5 text-xs">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="font-extrabold text-slate-700 block mb-1.5">
                  Full Name *
                </label>
                <div className="relative">
                  <User
                    size={15}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => updateField("name", e.target.value)}
                    disabled={isBusy}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:bg-white focus:border-[#1E3A8A] focus:ring-4 focus:ring-blue-900/10"
                  />
                </div>
                {fieldErrors.name && (
                  <p className="text-rose-500 font-semibold mt-1">{fieldErrors.name}</p>
                )}
              </div>

              <div>
                <label className="font-extrabold text-slate-700 block mb-1.5">
                  Email Address (Verified)
                </label>
                <div className="relative">
                  <Mail
                    size={15}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="email"
                    value={user.email}
                    disabled
                    className="w-full rounded-xl border border-slate-200 bg-slate-100 pl-10 pr-3.5 py-2.5 text-sm font-semibold text-slate-500 cursor-not-allowed"
                  />
                </div>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="font-extrabold text-slate-700 block mb-1.5">
                  University ID
                </label>
                <div className="relative">
                  <Hash
                    size={15}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="text"
                    placeholder="e.g., 41250102654"
                    value={formData.universityId ?? ""}
                    onChange={(e) => updateField("universityId", e.target.value)}
                    disabled={isBusy}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:bg-white focus:border-[#1E3A8A] focus:ring-4 focus:ring-blue-900/10"
                  />
                </div>
              </div>

              <div>
                <label className="font-extrabold text-slate-700 block mb-1.5">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone
                    size={15}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="tel"
                    placeholder="+880 1XXX-XXXXXX"
                    value={formData.phone ?? ""}
                    onChange={(e) => updateField("phone", e.target.value)}
                    disabled={isBusy}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:bg-white focus:border-[#1E3A8A] focus:ring-4 focus:ring-blue-900/10"
                  />
                </div>
                {fieldErrors.phone && (
                  <p className="text-rose-500 font-semibold mt-1">{fieldErrors.phone}</p>
                )}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="font-extrabold text-slate-700 block mb-1.5">
                  Department
                </label>
                <div className="relative">
                  <Building2
                    size={15}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <select
                    value={formData.department ?? ""}
                    onChange={(e) => updateField("department", e.target.value)}
                    disabled={isBusy}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:bg-white focus:border-[#1E3A8A] focus:ring-4 focus:ring-blue-900/10"
                  >
                    <option value="">Select Department</option>
                    {DEPARTMENT_OPTIONS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="font-extrabold text-slate-700 block mb-1.5">
                  Designation
                </label>
                <div className="relative">
                  <Briefcase
                    size={15}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <select
                    value={formData.designation ?? "Student"}
                    onChange={(e) => updateField("designation", e.target.value)}
                    disabled={isBusy}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:bg-white focus:border-[#1E3A8A] focus:ring-4 focus:ring-blue-900/10"
                  >
                    {DESIGNATION_OPTIONS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                    {formData.designation &&
                      !DESIGNATION_OPTIONS.includes(
                        formData.designation as (typeof DESIGNATION_OPTIONS)[number]
                      ) && (
                        <option value={formData.designation}>
                          {formData.designation}
                        </option>
                      )}
                  </select>
                </div>
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-extrabold text-slate-700 block mb-1.5">
                    Default Building
                  </label>
                  <div className="relative">
                    <MapPin
                      size={15}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="text"
                      placeholder="e.g., Academic Building A"
                      value={formData.building ?? ""}
                      onChange={(e) => updateField("building", e.target.value)}
                      disabled={isBusy}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:bg-white focus:border-[#1E3A8A] focus:ring-4 focus:ring-blue-900/10"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-extrabold text-slate-700 block mb-1.5">
                    Default Floor
                  </label>
                  <div className="relative">
                    <Layers
                      size={15}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="text"
                      placeholder="e.g., 3rd Floor"
                      value={formData.floor ?? ""}
                      onChange={(e) => updateField("floor", e.target.value)}
                      disabled={isBusy}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:bg-white focus:border-[#1E3A8A] focus:ring-4 focus:ring-blue-900/10"
                    />
                  </div>
                </div>
              </div>
              <p className="text-[11px] font-medium text-slate-500">
                Used to auto-fill Building & Floor when reporting issues — in AI chat you can just type the room number (or override anytime).
              </p>
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-end">
              <button
                type="submit"
                disabled={isBusy}
                className="btn-primary px-6 py-3 rounded-xl text-white font-extrabold text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {updateProfileMutation.isPending ? (
                  <>
                    <Loader2 size={15} className="animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={15} />
                    Save Profile Changes
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Right 5 Cols: Account Activity & Permissions */}
        <div className="lg:col-span-5 space-y-6">
          <div className="dash-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">
                Ticket Activity
              </h3>
              <span className="text-xs font-extrabold text-[#1E3A8A]">
                Live Sync
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                <p className="text-2xl font-extrabold text-slate-900 tabular-nums">
                  {ticketsQuery.isLoading ? "–" : tickets.length}
                </p>
                <span className="text-[10px] font-bold uppercase text-slate-400">
                  Total
                </span>
              </div>
              <div className="p-3 rounded-2xl bg-amber-50/70 border border-amber-100">
                <p className="text-2xl font-extrabold text-amber-600 tabular-nums">
                  {ticketsQuery.isLoading ? "–" : activeCount}
                </p>
                <span className="text-[10px] font-bold uppercase text-amber-700/70">
                  Active
                </span>
              </div>
              <div className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-100">
                <p className="text-2xl font-extrabold text-emerald-600 tabular-nums">
                  {ticketsQuery.isLoading ? "–" : resolvedCount}
                </p>
                <span className="text-[10px] font-bold uppercase text-emerald-700/70">
                  Resolved
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <button
                type="button"
                onClick={onViewTickets}
                className="py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-[#1E3A8A] font-extrabold text-xs inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <Ticket size={14} />
                View Tickets
              </button>
              <button
                type="button"
                onClick={onOpenReportModal}
                className="btn-primary py-2.5 px-3 rounded-xl text-white font-extrabold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus size={14} />
                Report Issue
              </button>
            </div>
          </div>

          <div className="dash-card p-6 space-y-3">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#1E3A8A]">
              <ShieldCheck size={15} />
              Portal Access
            </div>
            <p className="text-sm font-extrabold text-slate-900">
              Signed in as {user.role}
            </p>
            <p className="text-xs text-slate-500 leading-relaxed">
              {user.role === "ADMIN"
                ? "You can dispatch tickets, monitor staff workloads, review volunteer applications, view analytics, and manage user accounts."
                : user.role === "STAFF"
                  ? "You can manage assigned tickets, upload after-repair proof photos, message reporters, and claim verified volunteer certificates."
                  : "You can report campus issues, track live repair updates, chat with assigned staff, and verify or reopen completed repairs."}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
