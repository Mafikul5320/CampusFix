"use client";

import { useState } from "react";
import Image from "next/image";
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  DoorOpen,
  Layers,
  Loader2,
  Pencil,
  Sparkles,
  Tag,
} from "lucide-react";
import { toast } from "sonner";
import { useCreateTicketMutation } from "@/hooks/useTickets";
import {
  CATEGORY_LABEL,
  createTicketSchema,
  PRIORITY_BADGE,
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
} from "@/lib/validations/ticket.schema";
import { IAiTicketDraft } from "@/services/ai.client";
import { uploadClientService } from "@/services/upload.client";
import { ITicket, TicketCategory, TicketPriority } from "@/types/ticket";

export interface AttachedPhotoItem {
  file: File;
  previewUrl: string;
}

interface TicketReadyCardProps {
  draft: IAiTicketDraft;
  attachedFiles: AttachedPhotoItem[];
  onDraftChange: (updatedDraft: IAiTicketDraft) => void;
  onTicketCreated: (ticket: ITicket) => void;
}

export default function TicketReadyCard({
  draft,
  attachedFiles,
  onDraftChange,
  onTicketCreated,
}: TicketReadyCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const createMutation = useCreateTicketMutation();
  const isSubmitting = isUploading || createMutation.isPending;

  const updateField = <K extends keyof IAiTicketDraft>(
    field: K,
    value: IAiTicketDraft[K]
  ) => {
    setValidationError(null);
    onDraftChange({
      ...draft,
      [field]: value,
    });
  };

  const handleSubmitTicket = async () => {
    const parsed = createTicketSchema.safeParse(draft);
    if (!parsed.success) {
      const firstError =
        parsed.error.issues[0]?.message ||
        "Please complete all required ticket fields";
      setValidationError(firstError);
      setIsEditing(true);
      return;
    }

    setValidationError(null);

    let attachmentUrls: string[] = [];
    if (attachedFiles.length > 0) {
      setIsUploading(true);
      try {
        attachmentUrls = await uploadClientService.uploadImages(
          attachedFiles.map((item) => item.file)
        );
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to upload photo(s)";
        toast.error(message);
        return;
      } finally {
        setIsUploading(false);
      }
    }

    try {
      const createdTicket = await createMutation.mutateAsync({
        ...parsed.data,
        attachmentUrls,
      });
      setIsEditing(false);
      onTicketCreated(createdTicket);
    } catch {
      // Mutation hook already surfaces toast notification
    }
  };

  const priorityMeta = PRIORITY_BADGE[draft.priority] ?? PRIORITY_BADGE.MEDIUM;
  const categoryLabel = CATEGORY_LABEL[draft.category] ?? draft.category;

  return (
    <div className="rounded-2xl border border-[#EBD8A7] bg-white shadow-[0_12px_30px_-14px_rgba(30,58,138,0.2)] overflow-hidden animate-view">
      {/* Royal Sapphire & Champagne Dispatch Card Header */}
      <div className="relative px-3.5 py-2.5 bg-gradient-to-r from-[#1E40AF] via-[#1E3A8A] to-[#172554] border-b border-[#D4AF37]/40 text-white flex items-center justify-between gap-2 overflow-hidden">
        <div className="relative flex items-center gap-2 min-w-0">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#F3DC9B] bg-[#FDF8EC]/15 border border-[#D4AF37]/50 px-2.5 py-0.5 rounded-full whitespace-nowrap">
            <CheckCircle2 size={11} />
            Ready to Submit
          </span>
          <span
            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${priorityMeta.cls}`}
          >
            {priorityMeta.label}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setIsEditing((prev) => !prev)}
          disabled={isSubmitting}
          aria-label={isEditing ? "Finish editing details" : "Edit details"}
          className="relative inline-flex items-center gap-1 text-[10.5px] font-bold text-slate-200 hover:text-white bg-white/10 hover:bg-white/20 border border-white/15 rounded-lg px-2 py-1 transition cursor-pointer disabled:opacity-50 whitespace-nowrap"
        >
          {isEditing ? (
            <>
              <Check size={11} />
              Done
            </>
          ) : (
            <>
              <Pencil size={11} />
              Edit Details
            </>
          )}
        </button>
      </div>

      {/* Card Body */}
      <div className="p-3.5 space-y-3">
        {validationError && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 px-2.5 py-2 text-[11px] font-semibold text-rose-700 flex items-center gap-1.5">
            <AlertCircle size={13} className="shrink-0 text-rose-500" />
            <span>{validationError}</span>
          </div>
        )}

        {isEditing ? (
          <div className="space-y-2.5 text-xs">
            <div>
              <label className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Title
              </label>
              <input
                type="text"
                value={draft.title}
                onChange={(e) => updateField("title", e.target.value)}
                disabled={isSubmitting}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900 outline-none focus:border-[#1E3A8A] focus:ring-2 focus:ring-blue-900/10"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Category
                </label>
                <select
                  value={draft.category}
                  onChange={(e) =>
                    updateField("category", e.target.value as TicketCategory)
                  }
                  disabled={isSubmitting}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 outline-none focus:border-[#1E3A8A]"
                >
                  {TICKET_CATEGORIES.map((cat) => (
                    <option key={cat.value} value={cat.value}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Priority
                </label>
                <select
                  value={draft.priority}
                  onChange={(e) =>
                    updateField("priority", e.target.value as TicketPriority)
                  }
                  disabled={isSubmitting}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 outline-none focus:border-[#1E3A8A]"
                >
                  {TICKET_PRIORITIES.map((prio) => (
                    <option key={prio.value} value={prio.value}>
                      {prio.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Building
                </label>
                <input
                  type="text"
                  value={draft.building}
                  onChange={(e) => updateField("building", e.target.value)}
                  disabled={isSubmitting}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900 outline-none focus:border-[#1E3A8A]"
                />
              </div>

              <div>
                <label className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Floor
                </label>
                <input
                  type="text"
                  value={draft.floor}
                  onChange={(e) => updateField("floor", e.target.value)}
                  disabled={isSubmitting}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900 outline-none focus:border-[#1E3A8A]"
                />
              </div>

              <div>
                <label className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Room
                </label>
                <input
                  type="text"
                  value={draft.roomNumber}
                  onChange={(e) => updateField("roomNumber", e.target.value)}
                  disabled={isSubmitting}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900 outline-none focus:border-[#1E3A8A]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Description
              </label>
              <textarea
                rows={3}
                value={draft.description}
                onChange={(e) => updateField("description", e.target.value)}
                disabled={isSubmitting}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 outline-none focus:border-[#1E3A8A] resize-none"
              />
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {/* Title + Photo Row */}
            <div className="flex items-start gap-3">
              {attachedFiles.length > 0 && (
                <div className="relative w-16 h-16 rounded-xl overflow-hidden border border-slate-200 shrink-0 bg-slate-100 shadow-xs">
                  <Image
                    src={attachedFiles[0].previewUrl}
                    alt="Attached campus issue"
                    fill
                    unoptimized
                    className="object-cover"
                  />
                  {attachedFiles.length > 1 && (
                    <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded-md bg-[#172554]/85 text-[9.5px] font-bold text-white border border-white/15">
                      +{attachedFiles.length - 1}
                    </span>
                  )}
                </div>
              )}

              <div className="min-w-0 flex-1 space-y-1.5">
                <h4 className="text-[13.5px] font-extrabold text-slate-900 leading-snug">
                  {draft.title}
                </h4>

                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-[#1E3A8A] border border-blue-200/80">
                  <Tag size={10} />
                  {categoryLabel}
                </span>
              </div>
            </div>

            {/* 3-Chip Location Spec Row */}
            <div className="grid grid-cols-3 gap-1.5">
              <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-2 py-1.5 min-w-0">
                <span className="flex items-center gap-1 text-[9px] font-extrabold uppercase tracking-wider text-slate-400">
                  <Building2 size={9} className="text-[#1E3A8A]" />
                  Building
                </span>
                <p className="text-[11px] font-bold text-slate-800 truncate mt-0.5">
                  {draft.building}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-2 py-1.5 min-w-0">
                <span className="flex items-center gap-1 text-[9px] font-extrabold uppercase tracking-wider text-slate-400">
                  <Layers size={9} className="text-blue-500" />
                  Floor
                </span>
                <p className="text-[11px] font-bold text-slate-800 truncate mt-0.5">
                  {draft.floor}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-2 py-1.5 min-w-0">
                <span className="flex items-center gap-1 text-[9px] font-extrabold uppercase tracking-wider text-slate-400">
                  <DoorOpen size={9} className="text-[#8A6518]" />
                  Room
                </span>
                <p className="text-[11px] font-bold text-slate-800 truncate mt-0.5">
                  {draft.roomNumber}
                </p>
              </div>
            </div>

            {/* Description Accent Block */}
            <div className="relative rounded-xl bg-slate-50/90 border border-slate-200/70 pl-3.5 pr-3 py-2 text-xs text-slate-600 leading-relaxed overflow-hidden">
              <span className="absolute left-0 inset-y-0 w-1 bg-gradient-to-b from-[#1E40AF] to-[#C8A24E]" />
              {draft.description}
            </div>
          </div>
        )}

        {/* Luminous Submit CTA */}
        <button
          type="button"
          onClick={handleSubmitTicket}
          disabled={isSubmitting}
          className="relative overflow-hidden w-full btn-primary text-white text-xs font-extrabold py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer group"
        >
          {!isSubmitting && (
            <span className="absolute inset-0 ai-sheen-sweep pointer-events-none opacity-60" />
          )}
          {isSubmitting ? (
            <>
              <Loader2 size={14} className="animate-spin" />
              <span>
                {isUploading ? "Uploading photo..." : "Submitting ticket..."}
              </span>
            </>
          ) : (
            <>
              <Sparkles size={14} />
              <span>Submit Ticket</span>
              <ArrowRight
                size={13}
                className="group-hover:translate-x-0.5 transition-transform"
              />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
