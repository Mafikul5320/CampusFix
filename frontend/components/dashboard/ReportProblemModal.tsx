"use client";

import { ChangeEvent, FormEvent, useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  AlertCircle,
  Camera,
  ImagePlus,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { useUploadImagesMutation } from "@/hooks/useAdmin";
import { useSessionQuery } from "@/hooks/useAuth";
import { useCreateTicketMutation } from "@/hooks/useTickets";
import MotionModal from "@/components/ui/motion/MotionModal";
import PresetIssueIcon from "@/components/ui/PresetIssueIcon";
import {
  QUICK_ISSUE_PRESETS,
  QuickIssuePreset,
} from "@/lib/constants/issue-presets";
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
  const [buildingTouched, setBuildingTouched] = useState(false);
  const [floorTouched, setFloorTouched] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [files, setFiles] = useState<PreviewFile[]>([]);
  const [activePresetId, setActivePresetId] = useState<string | null>(null);

  const buildingInputRef = useRef<HTMLInputElement>(null);
  const roomInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const uploadMutation = useUploadImagesMutation();
  const createMutation = useCreateTicketMutation();

  const isSubmitting = uploadMutation.isPending || createMutation.isPending;

  const effectiveBuilding = buildingTouched
    ? formData.building
    : formData.building || sessionUser?.building || "";
  const effectiveFloor = floorTouched
    ? formData.floor
    : formData.floor || sessionUser?.floor || "";

  useEffect(() => {
    return () => {
      files.forEach((f) => URL.revokeObjectURL(f.previewUrl));
    };
  }, [files]);

  const updateField = <K extends keyof CreateTicketFormValues>(
    field: K,
    value: CreateTicketFormValues[K]
  ) => {
    if (field === "building") setBuildingTouched(true);
    if (field === "floor") setFloorTouched(true);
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
    setActivePresetId(null);
    setBuildingTouched(false);
    setFloorTouched(false);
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

  const applyPreset = (preset: QuickIssuePreset) => {
    setActivePresetId(preset.id);
    setFormData((prev) => ({
      ...prev,
      title: preset.suggestedTitle,
      category: preset.category,
      priority: preset.priority,
    }));
    setFieldErrors((prev) => ({
      ...prev,
      title: undefined,
      category: undefined,
      priority: undefined,
    }));

    window.setTimeout(() => {
      if (effectiveBuilding.trim() && effectiveFloor.trim()) {
        roomInputRef.current?.focus();
      } else {
        buildingInputRef.current?.focus();
      }
    }, 0);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const parsed = createTicketSchema.safeParse({
      ...formData,
      building: effectiveBuilding,
      floor: effectiveFloor,
    });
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
    <MotionModal isOpen={isOpen} onClose={resetAndClose} maxWidthClass="max-w-2xl">
      <div className="bg-white rounded-3xl border border-slate-200 max-w-2xl w-full overflow-hidden shadow-2xl max-h-[92vh] flex flex-col">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-[#1E40AF] via-[#1E3A8A] to-[#172554] border-b border-[#D4AF37]/35 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-xl bg-white/12 border border-[#D4AF37]/45 text-[#F3DC9B] flex items-center justify-center">
              <Plus size={18} strokeWidth={1.75} />
            </span>
            <div>
              <h3 className="text-sm font-extrabold">Report a Campus Issue</h3>
              <p className="text-[11px] text-slate-200">
                Add location, priority, and photos to create a trackable ticket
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

          {/* Quick Issue Presets */}
          <div className="rounded-2xl bg-slate-50/90 border border-slate-200/80 p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-slate-700">
                <Sparkles size={12} className="text-[#8A6518]" />
                Quick Issue Presets
              </span>
              <span className="text-[10px] font-semibold text-slate-400">
                1-tap auto-fill
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_ISSUE_PRESETS.map((preset) => {
                const isSelected = activePresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => applyPreset(preset)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition cursor-pointer disabled:opacity-50 ${isSelected
                      ? "bg-[#1E3A8A] text-white border-[#1E3A8A] shadow-xs"
                      : "bg-white hover:bg-blue-50/70 text-slate-700 hover:text-[#1E3A8A] border-slate-200 hover:border-blue-200"
                      }`}
                  >
                    <PresetIssueIcon iconKey={preset.iconKey} size={13} />
                    <span>{preset.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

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
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none focus:bg-white focus:border-[#1E3A8A] focus:ring-4 focus:ring-blue-900/10"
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
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:bg-white focus:border-[#1E3A8A] focus:ring-4 focus:ring-blue-900/10"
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
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:bg-white focus:border-[#1E3A8A] focus:ring-4 focus:ring-blue-900/10"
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
                ref={buildingInputRef}
                type="text"
                placeholder="e.g., Academic Building A"
                value={effectiveBuilding}
                onChange={(e) => updateField("building", e.target.value)}
                disabled={isSubmitting}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none focus:bg-white focus:border-[#1E3A8A] focus:ring-4 focus:ring-blue-900/10"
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
                placeholder="e.g., 3rd Floor"
                value={effectiveFloor}
                onChange={(e) => updateField("floor", e.target.value)}
                disabled={isSubmitting}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none focus:bg-white focus:border-[#1E3A8A] focus:ring-4 focus:ring-blue-900/10"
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
                ref={roomInputRef}
                type="text"
                placeholder="e.g., Room 304"
                value={formData.roomNumber}
                onChange={(e) => updateField("roomNumber", e.target.value)}
                disabled={isSubmitting}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none focus:bg-white focus:border-[#1E3A8A] focus:ring-4 focus:ring-blue-900/10"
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
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm font-medium text-slate-900 outline-none focus:bg-white focus:border-[#1E3A8A] focus:ring-4 focus:ring-blue-900/10"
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
            <div className="border-2 border-dashed border-slate-300 bg-[#F7F9FC] rounded-2xl p-4 text-center space-y-3">
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-blue-50/70 border border-slate-200 hover:border-blue-200 text-[#1E3A8A] text-xs font-extrabold cursor-pointer transition shadow-2xs">
                  <ImagePlus size={15} />
                  <span>Choose Gallery</span>
                  <input
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFilesSelected}
                    disabled={isSubmitting || files.length >= 5}
                    className="sr-only"
                  />
                </label>

                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  disabled={isSubmitting || files.length >= 5}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl btn-primary text-white text-xs font-extrabold cursor-pointer disabled:opacity-50"
                >
                  <Camera size={15} />
                  <span>Take Photo</span>
                </button>
                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleFilesSelected}
                  disabled={isSubmitting || files.length >= 5}
                  className="sr-only"
                />
              </div>

              <p className="text-[11px] text-slate-500">
                JPG, PNG, WEBP · Max 5MB per file · {files.length}/5 selected
              </p>
            </div>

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
    </MotionModal>
  );
}
