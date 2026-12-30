"use client";

import { FormEvent, useState } from "react";
import Image from "next/image";
import {
  Award,
  Check,
  Clock,
  History,
  Loader2,
  MapPin,
  MessageSquare,
  RotateCcw,
  Send,
  Star,
  UserCheck,
  X,
} from "lucide-react";
import MotionModal from "@/components/ui/motion/MotionModal";
import {
  usePostCommentMutation,
  useTicketDetailQuery,
  useUpdateCreditHoursMutation,
  useVerifyTicketMutation,
} from "@/hooks/useTickets";
import {
  CATEGORY_LABEL,
  commentSchema,
  formatTicketLocation,
  PRIORITY_BADGE,
  STATUS_BADGE,
} from "@/lib/validations/ticket.schema";

interface TicketDetailModalProps {
  ticketId: string | null;
  currentUserId: string;
  currentUserRole?: string;
  onClose: () => void;
}

function TicketCreditHoursEditor({
  ticketId,
  initialHours,
}: {
  ticketId: string;
  initialHours: number;
}) {
  const [hoursInput, setHoursInput] = useState(String(initialHours));
  const [errorMsg, setErrorMsg] = useState("");
  const updateCreditMutation = useUpdateCreditHoursMutation();

  const handleSave = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const numeric = Number(hoursInput);
    if (!Number.isFinite(numeric) || numeric < 0.5 || numeric > 500) {
      setErrorMsg("Enter between 0.5 and 500 hours");
      return;
    }
    setErrorMsg("");
    updateCreditMutation.mutate({
      id: ticketId,
      payload: { creditHours: numeric },
    });
  };

  return (
    <form
      onSubmit={handleSave}
      className="rounded-xl bg-[#FDF8EC] border border-[#EBD8A7] p-3 flex flex-wrap items-center justify-between gap-2.5"
    >
      <div className="flex items-center gap-2 text-xs font-extrabold text-[#8A6518]">
        <Award size={14} className="shrink-0" />
        <span>Volunteer Credit Hours</span>
      </div>
      <div className="flex items-center gap-2">
        <input
          type="number"
          step="0.5"
          min="0.5"
          max="500"
          value={hoursInput}
          onChange={(e) => {
            setHoursInput(e.target.value);
            if (errorMsg) setErrorMsg("");
          }}
          disabled={updateCreditMutation.isPending}
          className="w-24 rounded-lg border border-[#EBD8A7] bg-white px-2.5 py-1.5 text-xs font-extrabold text-slate-900 outline-none focus:border-[#1E3A8A]"
        />
        <button
          type="submit"
          disabled={updateCreditMutation.isPending}
          className="btn-primary px-3 py-1.5 rounded-lg text-white text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer disabled:opacity-60"
        >
          {updateCreditMutation.isPending ? (
            <Loader2 size={12} className="animate-spin" />
          ) : (
            <Check size={12} />
          )}
          <span>Save Hours</span>
        </button>
      </div>
      {errorMsg && (
        <p className="w-full text-[11px] font-semibold text-rose-600">
          {errorMsg}
        </p>
      )}
    </form>
  );
}

function TicketVerifyPanel({ ticketId }: { ticketId: string }) {
  const [rating, setRating] = useState(5);
  const [note, setNote] = useState("");
  const [verifyError, setVerifyError] = useState("");
  const verifyMutation = useVerifyTicketMutation();

  const submitVerify = (approve: boolean) => {
    const trimmed = note.trim();
    if (!approve && !trimmed) {
      setVerifyError("Please explain why the issue still needs work.");
      return;
    }
    setVerifyError("");
    verifyMutation.mutate({
      id: ticketId,
      payload: approve
        ? {
          action: "APPROVE",
          rating,
          feedback: trimmed || undefined,
        }
        : {
          action: "REJECT",
          rejectionReason: trimmed,
        },
    });
  };

  return (
    <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 block">
            Reporter Verification Needed
          </span>
          <p className="text-xs font-extrabold text-slate-900">
            Is the problem resolved? Approve to close or reopen for rework.
          </p>
        </div>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              aria-label={`Rate ${star} stars`}
              className="p-0.5 cursor-pointer"
            >
              <Star
                size={16}
                className={
                  star <= rating
                    ? "fill-amber-400 text-amber-400"
                    : "text-slate-300"
                }
              />
            </button>
          ))}
        </div>
      </div>

      <input
        type="text"
        value={note}
        onChange={(e) => {
          setNote(e.target.value);
          if (verifyError) setVerifyError("");
        }}
        disabled={verifyMutation.isPending}
        placeholder="Optional feedback (or required reason if reopening)..."
        className="w-full rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 outline-none focus:border-[#1E3A8A]"
      />
      {verifyError && (
        <p className="text-[11px] font-semibold text-rose-600">{verifyError}</p>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={verifyMutation.isPending}
          onClick={() => submitVerify(true)}
          className="btn-primary px-4 py-2 rounded-xl text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
        >
          {verifyMutation.isPending ? (
            <Loader2 size={13} className="animate-spin" />
          ) : (
            <Check size={13} />
          )}
          <span>Approve &amp; Close Ticket</span>
        </button>

        <button
          type="button"
          disabled={verifyMutation.isPending}
          onClick={() => submitVerify(false)}
          className="px-4 py-2 rounded-xl bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
        >
          <RotateCcw size={13} />
          <span>Reopen Issue</span>
        </button>
      </div>
    </div>
  );
}

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function TicketDetailModal({
  ticketId,
  currentUserId,
  currentUserRole,
  onClose,
}: TicketDetailModalProps) {
  const [message, setMessage] = useState("");
  const [msgError, setMsgError] = useState("");

  const { data: ticket, isLoading, isError, error } = useTicketDetailQuery(ticketId);
  const postCommentMutation = usePostCommentMutation();

  const handleSendComment = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!ticketId) return;
    const parsed = commentSchema.safeParse({ message });
    if (!parsed.success) {
      setMsgError(parsed.error.issues[0]?.message || "Message is required");
      return;
    }

    setMsgError("");
    postCommentMutation.mutate(
      { ticketId, payload: { message: parsed.data.message } },
      {
        onSuccess: () => {
          setMessage("");
        },
      }
    );
  };

  return (
    <MotionModal
      isOpen={Boolean(ticketId)}
      onClose={onClose}
      maxWidthClass="max-w-4xl"
    >
      {ticketId && (
        <div className="bg-white rounded-3xl border border-slate-200 max-w-4xl w-full overflow-hidden shadow-2xl max-h-[92vh] flex flex-col">
          {/* Header */}
          <div className="px-6 py-4 bg-gradient-to-r from-[#1E40AF] via-[#1E3A8A] to-[#172554] border-b border-[#D4AF37]/35 text-white flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-9 h-9 rounded-xl bg-white/12 border border-[#D4AF37]/45 text-[#F3DC9B] flex items-center justify-center shrink-0">
                <MessageSquare size={16} strokeWidth={1.75} />
              </span>
              <div className="min-w-0">
                <h3 className="text-sm font-extrabold truncate">
                  {ticket
                    ? `Ticket #${ticket.ticketCode} · ${ticket.title}`
                    : "Loading Ticket Details..."}
                </h3>
                {ticket && (
                  <p className="text-[11px] text-slate-200 truncate flex items-center gap-1.5">
                    <MapPin size={11} className="text-[#F3DC9B] shrink-0" />
                    {formatTicketLocation(
                      ticket.building,
                      ticket.floor,
                      ticket.roomNumber
                    )}{" "}
                    ·{" "}
                    {ticket.assignedStaff
                      ? `Assigned to ${ticket.assignedStaff.name}`
                      : "Unassigned"}
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close ticket modal"
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white shrink-0 cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>

          {/* Body */}
          {isLoading ? (
            <div className="p-8 space-y-4 animate-pulse">
              <div className="h-5 w-1/2 bg-slate-200 rounded" />
              <div className="h-20 w-full bg-slate-100 rounded-2xl" />
              <div className="grid md:grid-cols-2 gap-4">
                <div className="h-48 bg-slate-100 rounded-2xl" />
                <div className="h-48 bg-slate-100 rounded-2xl" />
              </div>
            </div>
          ) : isError || !ticket ? (
            <div className="p-10 text-center">
              <p className="font-bold text-rose-600 text-sm">
                {error?.message || "Could not load ticket details."}
              </p>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Summary Badges & Description */}
              <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-3 py-1 rounded-full text-[11px] font-extrabold border ${STATUS_BADGE[ticket.status].cls}`}
                    >
                      {STATUS_BADGE[ticket.status].label}
                    </span>
                    <span
                      className={`px-2.5 py-1 rounded-md text-[11px] font-extrabold border ${PRIORITY_BADGE[ticket.priority].cls}`}
                    >
                      {PRIORITY_BADGE[ticket.priority].label} Priority
                    </span>
                    <span className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-white border border-slate-200 text-slate-600">
                      {CATEGORY_LABEL[ticket.category]}
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1">
                    <Clock size={12} />
                    Reported {formatDateTime(ticket.createdAt)}
                  </span>
                  {typeof ticket.creditHours === "number" && (
                    <span className="px-2.5 py-1 rounded-md text-[11px] font-extrabold bg-[#FDF8EC] border border-[#EBD8A7] text-[#8A6518]">
                      {ticket.creditHours}h Credit
                    </span>
                  )}
                </div>

                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  {ticket.description}
                </p>

                <div className="flex flex-wrap gap-4 text-[11px] text-slate-500 pt-1">
                  <span>
                    <b className="text-slate-700">Reporter:</b> {ticket.reporter.name}
                    {ticket.reporter.department ? ` (${ticket.reporter.department})` : ""}
                  </span>
                  {ticket.assignedStaff && (
                    <span className="inline-flex items-center gap-1">
                      <UserCheck size={12} className="text-[#1E3A8A]" />
                      <b className="text-slate-700">Staff:</b> {ticket.assignedStaff.name}
                    </span>
                  )}
                  {ticket.rating && (
                    <span className="inline-flex items-center gap-1 text-amber-600 font-bold">
                      <Star size={12} className="fill-amber-400 text-amber-400" />
                      {ticket.rating}/5 Rating
                    </span>
                  )}
                </div>

                {ticket.resolutionNote && (
                  <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-900">
                    <b className="block text-[10px] uppercase tracking-wider text-emerald-700 mb-0.5">
                      Resolution Note
                    </b>
                    {ticket.resolutionNote}
                  </div>
                )}

                {ticket.rejectionReason && (
                  <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-900">
                    <b className="block text-[10px] uppercase tracking-wider text-rose-700 mb-0.5">
                      Reopen Reason
                    </b>
                    {ticket.rejectionReason}
                  </div>
                )}

                {currentUserRole === "ADMIN" && (
                  <TicketCreditHoursEditor
                    key={`${ticket.id}-${ticket.creditHours ?? 1}`}
                    ticketId={ticket.id}
                    initialHours={ticket.creditHours ?? 1}
                  />
                )}

                {ticket.status === "RESOLVED" &&
                  ticket.reporterId === currentUserId && (
                    <TicketVerifyPanel key={ticket.id} ticketId={ticket.id} />
                  )}
              </div>

              {/* Before & After Photos */}
              {(ticket.attachmentUrls.length > 0 ||
                ticket.resolutionProofUrls.length > 0) && (
                  <div className="grid sm:grid-cols-2 gap-4">
                    {ticket.attachmentUrls.length > 0 && (
                      <div>
                        <p className="text-xs font-extrabold text-slate-700 mb-2">
                          Before (Reported Photos)
                        </p>
                        <div className="grid grid-cols-3 gap-2">
                          {ticket.attachmentUrls.map((url, idx) => (
                            <a
                              key={url}
                              href={url}
                              target="_blank"
                              rel="noreferrer"
                              className="relative aspect-square rounded-xl overflow-hidden border border-slate-200 block"
                            >
                              <Image
                                src={url}
                                alt={`Before evidence ${idx + 1}`}
                                fill
                                unoptimized
                                className="object-cover hover:scale-105 transition"
                              />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    {ticket.resolutionProofUrls.length > 0 && (
                      <div>
                        <p className="text-xs font-extrabold text-emerald-700 mb-2">
                          After (Resolution Proof)
                        </p>
                        <div className="grid grid-cols-3 gap-2">
                          {ticket.resolutionProofUrls.map((url, idx) => (
                            <a
                              key={url}
                              href={url}
                              target="_blank"
                              rel="noreferrer"
                              className="relative aspect-square rounded-xl overflow-hidden border border-emerald-300 block"
                            >
                              <Image
                                src={url}
                                alt={`After proof ${idx + 1}`}
                                fill
                                unoptimized
                                className="object-cover hover:scale-105 transition"
                              />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                    {/* Status History Timeline + Discussion Split */}
                    <div className="grid md:grid-cols-12 gap-5">
                      {/* Vertical Audit History */}
                      <div className="md:col-span-5 rounded-2xl border border-slate-200 p-4 bg-white">
                        <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-4 flex items-center gap-1.5">
                          <History size={13} className="text-[#1E3A8A]" />
                          Status History ({ticket.history.length})
                        </h4>
                        <ol className="relative border-l-2 border-blue-100 ml-2 space-y-4">
                          {ticket.history.map((item) => (
                            <li key={item.id} className="pl-4 relative">
                              <span className="w-2.5 h-2.5 rounded-full bg-[#1E3A8A] ring-4 ring-white absolute -left-[6px] top-1" />
                              <p className="text-xs font-extrabold text-slate-900">
                                {STATUS_BADGE[item.newStatus].label}
                              </p>
                              <p className="text-[11px] text-slate-500">
                                By {item.changedBy.name} · {formatDateTime(item.createdAt)}
                              </p>
                              {item.note && (
                                <p className="text-[11px] text-slate-600 mt-1 bg-slate-50 rounded-lg px-2.5 py-1.5 border border-slate-100">
                                  {item.note}
                                </p>
                              )}
                            </li>
                          ))}
                        </ol>
                      </div>

                      {/* Live Ticket Comments / Discussion */}
                      <div className="md:col-span-7 rounded-2xl border border-slate-200 overflow-hidden flex flex-col bg-slate-50">
                        <div className="px-4 py-3 bg-white border-b border-slate-200 flex items-center justify-between">
                          <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
                            Ticket Discussion ({ticket.comments.length})
                          </h4>
                          <span className="text-[10px] font-bold text-[#1E3A8A]">
                            Reporter · Staff · Admin
                          </span>
                        </div>

                        <div className="p-4 h-64 overflow-y-auto space-y-3 text-xs flex-1">
                          {ticket.comments.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-center text-slate-400">
                              <MessageSquare size={22} className="mb-2 opacity-60" />
                              <p className="font-semibold">No messages yet</p>
                              <p className="text-[11px]">
                                Start the conversation with maintenance staff or admin.
                              </p>
                            </div>
                          ) : (
                            ticket.comments.map((comment) => {
                              const isMe = comment.authorId === currentUserId;
                              return (
                                <div
                                  key={comment.id}
                                  className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
                                >
                                  <div
                                    className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl ${isMe
                                      ? "btn-primary text-white"
                                      : "bg-white border border-slate-200 text-slate-800"
                                      }`}
                                  >
                                    <p className="font-extrabold text-[10px] opacity-80 mb-0.5">
                                      {comment.author.name} ({comment.author.role})
                                    </p>
                                    <p className="leading-relaxed">{comment.message}</p>
                                  </div>
                                  <span className="text-[10px] text-slate-400 mt-1 px-1">
                                    {formatDateTime(comment.createdAt)}
                                  </span>
                                </div>
                              );
                            })
                          )}
                        </div>

                        {ticket.status === "CLOSED" ? (
                          <div className="p-3 bg-white border-t border-slate-200 text-center text-[11px] font-semibold text-slate-500">
                            This ticket is verified and closed. Comments are locked.
                          </div>
                        ) : (
                          <form
                            onSubmit={handleSendComment}
                            className="p-3 bg-white border-t border-slate-200"
                          >
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                value={message}
                                onChange={(e) => {
                                  setMessage(e.target.value);
                                  if (msgError) setMsgError("");
                                }}
                                disabled={postCommentMutation.isPending}
                                placeholder="Write a message or update..."
                                className="flex-1 bg-slate-100 rounded-full px-4 py-2.5 text-xs font-medium text-slate-800 outline-none focus:bg-white focus:ring-4 focus:ring-blue-900/10 focus:border-[#1E3A8A]"
                              />
                              <button
                                type="submit"
                                disabled={postCommentMutation.isPending}
                                className="btn-primary px-4 py-2.5 rounded-full text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                              >
                                {postCommentMutation.isPending ? (
                                  <Loader2 size={13} className="animate-spin" />
                                ) : (
                                  <>
                                    Send <Send size={12} />
                                  </>
                                )}
                              </button>
                            </div>
                            {msgError && (
                              <p className="text-[11px] text-rose-500 font-semibold mt-1 pl-2">
                                {msgError}
                              </p>
                            )}
                          </form>
                        )}
                      </div>
                    </div>
            </div>
          )}
        </div>
      )}
    </MotionModal>
  );
}
