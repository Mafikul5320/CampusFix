"use client";

import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import Image from "next/image";
import {
  Award,
  Camera,
  Loader2,
  Send,
  Trash2,
  X,
} from "lucide-react";
import { z } from "zod";
import { useUploadImagesMutation } from "@/hooks/useAdmin";
import { useApplyVolunteerMutation } from "@/hooks/useVolunteer";
import MotionModal from "@/components/ui/motion/MotionModal";
import {
  DEPARTMENT_OPTIONS,
  extractZodFieldErrors,
} from "@/lib/validations/auth.schema";

const applySchema = z.object({
  department: z.string().trim().min(2, "Please select or enter your department"),
  skills: z
    .string()
    .trim()
    .min(5, "Please list at least a brief summary of your skills (min 5 chars)"),
  motivation: z
    .string()
    .trim()
    .min(15, "Please write why you want to join (min 15 chars)"),
});

type ApplyFormValues = z.infer<typeof applySchema>;
type FieldErrors = Partial<Record<keyof ApplyFormValues, string>>;

interface VolunteerApplyModalProps {
  isOpen: boolean;
  defaultDepartment?: string | null;
  onClose: () => void;
}

export default function VolunteerApplyModal({
  isOpen,
  defaultDepartment,
  onClose,
}: VolunteerApplyModalProps) {
  const [formData, setFormData] = useState<ApplyFormValues>({
    department: defaultDepartment || "",
    skills: "",
    motivation: "",
  });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [idFile, setIdFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const uploadMutation = useUploadImagesMutation();
  const applyMutation = useApplyVolunteerMutation();

  const isBusy = uploadMutation.isPending || applyMutation.isPending;

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const updateField = <K extends keyof ApplyFormValues>(
    field: K,
    value: ApplyFormValues[K]
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setIdFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const removeFile = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setIdFile(null);
    setPreviewUrl(null);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const parsed = applySchema.safeParse(formData);
    if (!parsed.success) {
      setFieldErrors(extractZodFieldErrors(parsed.error));
      return;
    }

    setFieldErrors({});
    try {
      let idCardUrl: string | undefined;
      if (idFile) {
        const urls = await uploadMutation.mutateAsync([idFile]);
        idCardUrl = urls[0];
      }

      await applyMutation.mutateAsync({
        department: parsed.data.department,
        skills: parsed.data.skills,
        motivation: parsed.data.motivation,
        ...(idCardUrl ? { idCardUrl } : {}),
      });

      setFormData({
        department: defaultDepartment || "",
        skills: "",
        motivation: "",
      });
      removeFile();
      onClose();
    } catch {
      // Errors toasted inside mutations
    }
  };

  return (
    <MotionModal isOpen={isOpen} onClose={onClose} maxWidthClass="max-w-xl">
      <div className="w-full max-w-xl rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 bg-gradient-to-r from-[#1E40AF] via-[#1E3A8A] to-[#172554] border-b border-[#D4AF37]/40 text-white relative overflow-hidden flex items-center justify-between gap-4">
          <div className="grid-pattern absolute inset-0 opacity-35 pointer-events-none" />
          <div className="relative z-10 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FDF8EC]/15 border border-[#D4AF37]/50 text-[#F3DC9B] flex items-center justify-center shrink-0">
              <Award size={19} strokeWidth={1.75} />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-extrabold">
                Campus Support Volunteer Application
              </h3>
              <p className="text-xs text-slate-200">
                Apply to become a Campus Support Volunteer and earn verified certificates
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isBusy}
            aria-label="Close modal"
            className="relative z-10 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4 text-xs">
          <div>
            <label className="font-extrabold text-slate-700 block mb-1.5">
              Department *
            </label>
            <select
              value={formData.department}
              onChange={(e) => updateField("department", e.target.value)}
              disabled={isBusy}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:bg-white focus:border-[#1E3A8A] focus:ring-4 focus:ring-blue-900/10"
            >
              <option value="">Select your department</option>
              {DEPARTMENT_OPTIONS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
            {fieldErrors.department && (
              <p className="text-rose-500 font-semibold mt-1">
                {fieldErrors.department}
              </p>
            )}
          </div>

          <div>
            <label className="font-extrabold text-slate-700 block mb-1.5">
              Relevant Technical / Campus Support Skills *
            </label>
            <input
              type="text"
              placeholder="e.g., Network troubleshooting, projector setup, lab hardware checks"
              value={formData.skills}
              onChange={(e) => updateField("skills", e.target.value)}
              disabled={isBusy}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:bg-white focus:border-[#1E3A8A] focus:ring-4 focus:ring-blue-900/10"
            />
            {fieldErrors.skills && (
              <p className="text-rose-500 font-semibold mt-1">
                {fieldErrors.skills}
              </p>
            )}
          </div>

          <div>
            <label className="font-extrabold text-slate-700 block mb-1.5">
              Why would you like to volunteer? *
            </label>
            <textarea
              rows={3}
              placeholder="Tell admins how you can support students and campus maintenance..."
              value={formData.motivation}
              onChange={(e) => updateField("motivation", e.target.value)}
              disabled={isBusy}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm font-medium text-slate-900 outline-none focus:bg-white focus:border-[#1E3A8A] focus:ring-4 focus:ring-blue-900/10"
            />
            {fieldErrors.motivation && (
              <p className="text-rose-500 font-semibold mt-1">
                {fieldErrors.motivation}
              </p>
            )}
          </div>

          {/* Optional Student ID Photo Upload */}
          <div>
            <label className="font-extrabold text-slate-700 block mb-1.5">
              University Student ID Photo (Optional)
            </label>

            {previewUrl ? (
              <div className="relative rounded-2xl overflow-hidden border border-slate-200 h-36 bg-slate-100">
                <Image
                  src={previewUrl}
                  alt="Student ID preview"
                  fill
                  unoptimized
                  className="object-contain"
                />
                <button
                  type="button"
                  onClick={removeFile}
                  disabled={isBusy}
                  aria-label="Remove ID photo"
                  className="absolute top-2 right-2 w-7 h-7 rounded-full bg-rose-600 text-white flex items-center justify-center shadow cursor-pointer"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ) : (
              <label className="block border-2 border-dashed border-slate-300 bg-[#F7F9FC] hover:bg-blue-50/50 hover:border-[#1E3A8A]/45 rounded-2xl p-4 text-center cursor-pointer transition">
                <Camera size={18} className="mx-auto text-[#1E3A8A] mb-1" />
                <p className="font-extrabold text-[#1E3A8A]">
                  Upload Student ID Card Image
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Helps admins verify your student identity faster
                </p>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  disabled={isBusy}
                  className="sr-only"
                />
              </label>
            )}
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={isBusy}
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isBusy}
              className="btn-primary px-6 py-2.5 rounded-xl text-white font-extrabold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {isBusy ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  <span>
                    {uploadMutation.isPending ? "Uploading ID..." : "Submitting..."}
                  </span>
                </>
              ) : (
                <>
                  <Send size={14} />
                  <span>Submit Application</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </MotionModal>
  );
}
