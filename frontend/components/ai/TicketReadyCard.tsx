"use client";

import { useState } from "react";
import Image from "next/image";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Loader2,
  MapPin,
  Pencil,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { useCreateTicketMutation } from "@/hooks/useTickets";
import {
  CATEGORY_LABEL,
  createTicketSchema,
  formatTicketLocation,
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
    <div className="rounded-2xl border border-indigo-200/80 bg-gradient-to-b from-indigo-50/55 via-white to-white p-3.5 shadow-sm space-y-3 animate-view">
      {/* Header Row */}
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
          <CheckCircle2 size={12} />
          Ticket Draft Ready
        </span>

        <button
          type="button"
          onClick={() => setIsEditing((prev) => !prev)}
          disabled={isSubmitting}
          aria-label={isEditing ? "Finish editing draft" : "Edit ticket details"}
          className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-600 hover:text-indigo-600 bg-white border border-slate-200 hover:border-indigo-200 rounded-lg px-2 py-1 transition cursor-pointer disabled:opacity-50"
        >
          {isEditing ? (
            <>
              <Check size={12} />
              Done
            </>
          ) : (
            <>
              <Pencil size={12} />
              Edit
            </>
          )}
        </button>
      </div>

      {validationError && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-2.5 py-2 text-[11px] font-semibold text-rose-700 flex items-center gap-1.5">
          <AlertCircle size={13} className="shrink-0 text-rose-500" />
          <span>{validationError}</span>
        </div>
      )}

      {isEditing ? (
        <div className="space-y-2.5 text-xs">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Title
            </label>
            <input
              type="text"
              value={draft.title}
              onChange={(e) => updateField("title", e.target.value)}
              disabled={isSubmitting}
              className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-900 outline-none focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Category
              </label>
              <select
                value={draft.category}
                onChange={(e) =>
                  updateField("category", e.target.value as TicketCategory)
                }
                disabled={isSubmitting}
                className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 outline-none focus:border-indigo-500"
              >
                {TICKET_CATEGORIES.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Priority
              </label>
              <select
                value={draft.priority}
                onChange={(e) =>
                  updateField("priority", e.target.value as TicketPriority)
                }
                disabled={isSubmitting}
                className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 outline-none focus:border-indigo-500"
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
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Building
              </label>
              <input
                type="text"
                value={draft.building}
                onChange={(e) => updateField("building", e.target.value)}
                disabled={isSubmitting}
                className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-900 outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Floor
              </label>
              <input
                type="text"
                value={draft.floor}
                onChange={(e) => updateField("floor", e.target.value)}
                disabled={isSubmitting}
                className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-900 outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Room
              </label>
              <input
                type="text"
                value={draft.roomNumber}
                onChange={(e) => updateField("roomNumber", e.target.value)}
                disabled={isSubmitting}
                className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-900 outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Description
            </label>
            <textarea
              rows={3}
              value={draft.description}
              onChange={(e) => updateField("description", e.target.value)}
              disabled={isSubmitting}
              className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 outline-none focus:border-indigo-500 resize-none"
            />
          </div>
        </div>
      ) : (
        <div className="space-y-2.5">
          <div className="flex items-start gap-3">
            {attachedFiles.length > 0 && (
              <div className="relative w-14 h-14 rounded-xl overflow-hidden border border-slate-200 shrink-0 bg-slate-100">
                <Image
                  src={attachedFiles[0].previewUrl}
                  alt="Attached campus issue"
                  fill
                  unoptimized
                  className="object-cover"
                />
                {attachedFiles.length > 1 && (
                  <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded-md bg-slate-900/80 text-[10px] font-bold text-white">
                    +{attachedFiles.length - 1}
                  </span>
                )}
              </div>
            )}

            <div className="min-w-0 flex-1 space-y-1.5">
              <h4 className="text-[13px] font-extrabold text-slate-900 leading-snug">
                {draft.title}
              </h4>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                  {categoryLabel}
                </span>
                <span
                  className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${priorityMeta.cls}`}
                >
                  {priorityMeta.label}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
            <MapPin size={13} className="text-indigo-500 shrink-0" />
            <span className="truncate">
              {formatTicketLocation(draft.building, draft.floor, draft.roomNumber)}
            </span>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed bg-slate-50/90 border border-slate-100 rounded-xl px-2.5 py-2">
            {draft.description}
          </p>
        </div>
      )}

      {/* Primary Submit CTA */}
      <button
        type="button"
        onClick={handleSubmitTicket}
        disabled={isSubmitting}
        className="w-full btn-primary text-white text-xs font-bold py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
      >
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
            <span>Ready to Submit Ticket</span>
          </>
        )}
      </button>
    </div>
  );
}
