"use client";

import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import Image from "next/image";
import {
  AlertCircle,
  Camera,
  Loader2,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { useUploadImagesMutation } from "@/hooks/useAdmin";
import { useSessionQuery } from "@/hooks/useAuth";
import { useCreateTicketMutation } from "@/hooks/useTickets";
import { extractZodFieldErrors } from "@/lib/validations/auth.schema";
import {
  CreateTicketFormValues,
  createTicketSchema,
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
} from "@/lib/validations/ticket.schema";

interface ReportProblemModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type FieldErrors = Partial<Record<keyof CreateTicketFormValues, string>>;

interface PreviewFile {
  file: File;
  previewUrl: string;
}

export default function ReportProblemModal({
  isOpen,
  onClose,
}: ReportProblemModalProps) {
  const { data: sessionUser } = useSessionQuery();

  const [formData, setFormData] = useState<CreateTicketFormValues>({
    title: "",
    description: "",
    category: "ELECTRICAL",
    priority: "MEDIUM",
    building: sessionUser?.building ?? "",
    floor: sessionUser?.floor ?? "",
    roomNumber: "",
  });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [files, setFiles] = useState<PreviewFile[]>([]);

  const uploadMutation = useUploadImagesMutation();
  const createMutation = useCreateTicketMutation();

  const isSubmitting = uploadMutation.isPending || createMutation.isPending;

  useEffect(() => {
    if (!isOpen) return;
    setFormData((prev) => ({
      ...prev,
      building: prev.building || sessionUser?.building || "",
      floor: prev.floor || sessionUser?.floor || "",
    }));
  }, [isOpen, sessionUser?.building, sessionUser?.floor]);

  useEffect(() => {
    return () => {
      files.forEach((f) => URL.revokeObjectURL(f.previewUrl));
    };
  }, [files]);

  if (!isOpen) return null;

  const updateField = <K extends keyof CreateTicketFormValues>(
    field: K,
    value: CreateTicketFormValues[K]
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleFilesSelected = (e: ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files ?? []);
    if (selected.length === 0) return;

    const remainingSlots = Math.max(0, 5 - files.length);
    const next = selected.slice(0, remainingSlots).map((file) => ({
      file,
      previewUrl: URL.createObjectURL(file),
    }));
    setFiles((prev) => [...prev, ...next]);
    e.target.value = "";
  };

  const removeFile = (index: number) => {
    setFiles((prev) => {
      const target = prev[index];
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((_, idx) => idx !== index);
    });
  };

  const resetAndClose = () => {
    files.forEach((f) => URL.revokeObjectURL(f.previewUrl));
    setFiles([]);
    setFieldErrors({});
    setFormData({
      title: "",
      description: "",
      category: "ELECTRICAL",
      priority: "MEDIUM",
      building: sessionUser?.building ?? "",
      floor: sessionUser?.floor ?? "",
      roomNumber: "",
    });
    onClose();
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const parsed = createTicketSchema.safeParse(formData);
    if (!parsed.success) {
      setFieldErrors(extractZodFieldErrors(parsed.error));
      return;
    }

    setFieldErrors({});

    try {
      let attachmentUrls: string[] = [];
      if (files.length > 0) {
        attachmentUrls = await uploadMutation.mutateAsync(
          files.map((item) => item.file)
        );
      }

      await createMutation.mutateAsync({
        ...parsed.data,
        attachmentUrls,
      });

      resetAndClose();
    } catch {
      // Errors are displayed via mutation toast and alert state
    }
  };

  const activeError = uploadMutation.error?.message || createMutation.error?.message;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
      <div className="bg-white rounded-3xl border border-slate-200 max-w-2xl w-full overflow-hidden shadow-2xl animate-view max-h-[92vh] flex flex-col">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-ink text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-xl btn-primary flex items-center justify-center">
              <Plus size={18} />
            </span>
            <div>
              <h3 className="text-sm font-extrabold">Report a Campus Problem</h3>
              <p className="text-[11px] text-slate-300">
                Submit location, priority, and photos to start tracking
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="p-6 overflow-y-auto space-y-4 text-xs"
        >
          {activeError && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-rose-700 font-semibold flex items-center gap-2">
              <AlertCircle size={15} className="shrink-0 text-rose-500" />
              <span>{activeError}</span>
            </div>
          )}

          <div>
            <label className="font-extrabold text-slate-700 block mb-1.5">
              Issue Title *
            </label>
            <input
              type="text"
              placeholder="e.g., Projector showing no signal in Room 304"
              value={formData.title}
              onChange={(e) => updateField("title", e.target.value)}
              disabled={isSubmitting}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none focus:bg-white focus:border-indigo-500"
            />
            {fieldErrors.title && (
              <p className="text-rose-500 font-semibold mt-1">{fieldErrors.title}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="font-extrabold text-slate-700 block mb-1.5">
                Category *
              </label>
              <select
                value={formData.category}
                onChange={(e) =>
                  updateField(
                    "category",
                    e.target.value as CreateTicketFormValues["category"]
                  )
                }
                disabled={isSubmitting}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:bg-white focus:border-indigo-500"
              >
                {TICKET_CATEGORIES.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="font-extrabold text-slate-700 block mb-1.5">
                Priority *
              </label>
              <select
                value={formData.priority}
                onChange={(e) =>
                  updateField(
                    "priority",
                    e.target.value as CreateTicketFormValues["priority"]
                  )
                }
                disabled={isSubmitting}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:bg-white focus:border-indigo-500"
              >
                {TICKET_PRIORITIES.map((prio) => (
                  <option key={prio.value} value={prio.value}>
                    {prio.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="font-extrabold text-slate-700 block mb-1.5">
                Building *
              </label>
              <input
                type="text"
                placeholder="Academic Building A"
                value={formData.building}
                onChange={(e) => updateField("building", e.target.value)}
                disabled={isSubmitting}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none focus:bg-white focus:border-indigo-500"
              />
              {fieldErrors.building && (
                <p className="text-rose-500 font-semibold mt-1">{fieldErrors.building}</p>
              )}
            </div>

            <div>
              <label className="font-extrabold text-slate-700 block mb-1.5">
                Floor *
              </label>
              <input
                type="text"
                placeholder="3rd Floor"
                value={formData.floor}
                onChange={(e) => updateField("floor", e.target.value)}
                disabled={isSubmitting}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none focus:bg-white focus:border-indigo-500"
              />
              {fieldErrors.floor && (
                <p className="text-rose-500 font-semibold mt-1">{fieldErrors.floor}</p>
              )}
            </div>

            <div>
              <label className="font-extrabold text-slate-700 block mb-1.5">
                Room Number *
              </label>
              <input
                type="text"
                placeholder="Room 304"
                value={formData.roomNumber}
                onChange={(e) => updateField("roomNumber", e.target.value)}
                disabled={isSubmitting}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none focus:bg-white focus:border-indigo-500"
              />
              {fieldErrors.roomNumber && (
                <p className="text-rose-500 font-semibold mt-1">
                  {fieldErrors.roomNumber}
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="font-extrabold text-slate-700 block mb-1.5">
              Detailed Description *
            </label>
            <textarea
              rows={3}
              placeholder="Explain what happened and any helpful details for the maintenance team..."
              value={formData.description}
              onChange={(e) => updateField("description", e.target.value)}
              disabled={isSubmitting}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm font-medium text-slate-900 outline-none focus:bg-white focus:border-indigo-500"
            />
            {fieldErrors.description && (
              <p className="text-rose-500 font-semibold mt-1">
                {fieldErrors.description}
              </p>
            )}
          </div>

          {/* Photo Evidence Picker */}
          <div>
            <label className="font-extrabold text-slate-700 block mb-1.5">
              Problem Photos (Optional · Up to 5)
            </label>
            <label className="block border-2 border-dashed border-indigo-200 bg-indigo-50/40 hover:bg-indigo-50 rounded-2xl p-4 text-center cursor-pointer transition">
              <Camera size={20} className="mx-auto text-indigo-500 mb-1" />
              <p className="text-xs font-extrabold text-indigo-700">
                Click to attach problem images (JPG, PNG, WEBP)
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Max 5MB per file · {files.length}/5 selected
              </p>
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFilesSelected}
                disabled={isSubmitting || files.length >= 5}
                className="sr-only"
              />
            </label>

            {files.length > 0 && (
              <div className="grid grid-cols-5 gap-2.5 mt-3">
                {files.map((item, index) => (
                  <div
                    key={item.previewUrl}
                    className="relative rounded-xl overflow-hidden border border-slate-200 aspect-square group"
                  >
                    <Image
                      src={item.previewUrl}
                      alt={`Attachment ${index + 1}`}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeFile(index)}
                      aria-label="Remove image"
                      className="absolute top-1 right-1 w-6 h-6 rounded-full bg-rose-600/90 text-white flex items-center justify-center opacity-90 hover:opacity-100 cursor-pointer"
                    >
                      <Trash2 size={11} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-100">
            <button
              type="button"
              onClick={resetAndClose}
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary px-6 py-2.5 rounded-xl text-white font-extrabold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  {uploadMutation.isPending ? "Uploading photos..." : "Submitting..."}
                </>
              ) : (
                "Submit Ticket"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
