"use client";

import { FormEvent, useState } from "react";
import {
  ExternalLink,
  Loader2,
  MapPin,
  MessageSquare,
  Plus,
  Send,
  Sparkles,
  UserCheck,
} from "lucide-react";
import {
  usePostCommentMutation,
  useTicketDetailQuery,
  useTicketsQuery,
} from "@/hooks/useTickets";
import {
  commentSchema,
  formatTicketLocation,
  STATUS_BADGE,
} from "@/lib/validations/ticket.schema";
import { IAuthUser } from "@/types/auth";

interface LiveChatViewProps {
  currentUser: IAuthUser;
  debouncedSearch: string;
  onOpenTicketModal: (ticketId: string) => void;
  onOpenReportModal: () => void;
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function LiveChatView({
  currentUser,
  debouncedSearch,
  onOpenTicketModal,
  onOpenReportModal,
}: LiveChatViewProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [msgError, setMsgError] = useState("");

  const ticketsQuery = useTicketsQuery({
    search: debouncedSearch,
    scope: currentUser.role === "STAFF" ? "all" : undefined,
    limit: 50,
  });

  const tickets = ticketsQuery.data?.tickets ?? [];
  const activeTicketId =
    (selectedId && tickets.some((t) => t.id === selectedId) ? selectedId : null) ||
    tickets.find((t) => t.status === "IN_PROGRESS")?.id ||
    tickets.find((t) => t.status === "ASSIGNED")?.id ||
    tickets[0]?.id ||
    null;

  const detailQuery = useTicketDetailQuery(activeTicketId, {
    refetchInterval: 8000,
  });
  const postCommentMutation = usePostCommentMutation();

  const detail = detailQuery.data;

  const handleSend = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!activeTicketId) return;

    const parsed = commentSchema.safeParse({ message });
    if (!parsed.success) {
      setMsgError(parsed.error.issues[0]?.message || "Message cannot be empty");
      return;
    }

    setMsgError("");
    postCommentMutation.mutate(
      {
        ticketId: activeTicketId,
        payload: { message: parsed.data.message },
      },
      {
        onSuccess: () => setMessage(""),
      }
    );
  };

  return (
    <section className="animate-view">
      <div className="dash-card overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[34rem]">
        {/* Left 4 Cols: Ticket Threads */}
        <aside className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-100 flex flex-col">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-extrabold text-slate-900 inline-flex items-center gap-1.5">
                <MessageSquare size={15} className="text-[#1E3A8A]" />
                <span>Live Ticket Threads</span>
              </h2>
              <p className="text-[11px] text-slate-400">
                Updates automatically
              </p>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200 inline-flex items-center gap-1">
              <Sparkles size={10} />
              Live
            </span>
          </div>

          {ticketsQuery.isLoading ? (
            <div className="p-4 space-y-2.5 animate-pulse">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-16 rounded-2xl bg-slate-100" />
              ))}
            </div>
          ) : tickets.length === 0 ? (
            <div className="p-8 text-center my-auto space-y-3">
              <MessageSquare size={26} className="mx-auto text-slate-300" />
              <p className="text-xs font-extrabold text-slate-800">
                No active ticket conversations yet
              </p>
              {currentUser.role !== "STAFF" && (
                <button
                  type="button"
                  onClick={onOpenReportModal}
                  className="btn-primary px-4 py-2 rounded-xl text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Plus size={13} />
                  Report an Issue
                </button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-slate-100 max-h-[30rem] overflow-y-auto">
              {tickets.map((t) => {
                const isSelected = t.id === activeTicketId;
                const counterpart =
                  currentUser.role === "STAFF"
                    ? `Reporter: ${t.reporter.name}`
                    : t.assignedStaff
                      ? `Staff: ${t.assignedStaff.name}`
                      : "Awaiting staff dispatch";

                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(t.id);
                      setMsgError("");
                    }}
                    className={`w-full text-left px-5 py-3.5 transition cursor-pointer ${isSelected
                      ? "bg-[#EFF6FF] border-l-4 border-l-[#1E3A8A]"
                      : "hover:bg-slate-50"
                      }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-[11px] font-extrabold text-[#1E3A8A]">
                        #{t.ticketCode}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold border ${STATUS_BADGE[t.status].cls}`}
                      >
                        {STATUS_BADGE[t.status].label}
                      </span>
                    </div>
                    <p className="text-xs font-extrabold text-slate-900 truncate">
                      {t.title}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate mt-0.5">
                      {counterpart}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </aside>

        {/* Right 8 Cols: Active Chat Stream & Composer */}
        <div className="lg:col-span-8 flex flex-col bg-slate-50/40">
          {!activeTicketId ? (
            <div className="flex-1 flex flex-col items-center justify-center p-10 text-center space-y-2">
              <MessageSquare size={30} className="text-slate-300" />
              <p className="text-sm font-extrabold text-slate-800">
                Select a ticket thread to chat with staff
              </p>
              <p className="text-xs text-slate-400 max-w-sm">
                Messages posted here stay permanently synced with the ticket timeline.
              </p>
            </div>
          ) : detailQuery.isLoading ? (
            <div className="flex-1 p-6 space-y-4 animate-pulse">
              <div className="h-14 rounded-2xl bg-slate-100" />
              <div className="h-48 rounded-2xl bg-slate-100" />
            </div>
          ) : !detail ? (
            <div className="flex-1 flex items-center justify-center p-8 text-xs font-semibold text-rose-600">
              Unable to load ticket conversation.
            </div>
          ) : (
            <>
              {/* Thread Header */}
              <div className="px-6 py-4 bg-white border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-extrabold text-[#1E3A8A]">
                      #{detail.ticketCode}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${STATUS_BADGE[detail.status].cls}`}
                    >
                      {STATUS_BADGE[detail.status].label}
                    </span>
                    {detail.assignedStaff && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                        <UserCheck size={11} />
                        {detail.assignedStaff.name}
                      </span>
                    )}
                  </div>
                  <h3 className="text-sm sm:text-base font-extrabold text-slate-900 truncate mt-0.5">
                    {detail.title}
                  </h3>
                  <p className="text-[11px] text-slate-500 inline-flex items-center gap-1">
                    <MapPin size={11} className="text-[#1E3A8A]" />
                    {formatTicketLocation(
                      detail.building,
                      detail.floor,
                      detail.roomNumber
                    )}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenTicketModal(detail.id)}
                  className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-[#1E3A8A] text-xs font-extrabold inline-flex items-center gap-1.5 transition cursor-pointer shrink-0"
                >
                  <ExternalLink size={13} />
                  <span>Full Ticket &amp; Photos</span>
                </button>
              </div>

              {/* Messages Feed */}
              <div className="flex-1 p-5 sm:p-6 space-y-4 overflow-y-auto max-h-[24rem]">
                {detail.comments.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center py-10 space-y-1.5">
                    <p className="text-xs font-extrabold text-slate-700">
                      No messages yet on #{detail.ticketCode}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Send the first message below to coordinate access or repair timing.
                    </p>
                  </div>
                ) : (
                  detail.comments.map((c) => {
                    const isMine = c.authorId === currentUser.id;
                    return (
                      <div
                        key={c.id}
                        className={`flex flex-col ${isMine ? "items-end" : "items-start"
                          }`}
                      >
                        <span className="text-[10px] font-bold text-slate-400 mb-1 px-1">
                          {isMine ? "You" : c.author.name} · {c.author.role} ·{" "}
                          {formatTime(c.createdAt)}
                        </span>
                        <div
                          className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-xs sm:text-sm leading-relaxed shadow-xs ${isMine
                            ? "btn-primary text-white rounded-br-sm"
                            : "bg-white border border-slate-200 text-slate-800 rounded-bl-sm"
                            }`}
                        >
                          {c.message}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Composer */}
              <form
                onSubmit={handleSend}
                className="p-4 sm:px-6 bg-white border-t border-slate-100 space-y-1.5"
              >
                <div className="flex items-center gap-2.5">
                  <input
                    type="text"
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (msgError) setMsgError("");
                    }}
                    disabled={postCommentMutation.isPending}
                    placeholder={`Message about #${detail.ticketCode}...`}
                    className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs sm:text-sm font-medium text-slate-900 outline-none focus:bg-white focus:border-[#1E3A8A] focus:ring-4 focus:ring-blue-900/10"
                  />
                  <button
                    type="submit"
                    disabled={postCommentMutation.isPending}
                    className="btn-primary px-5 py-2.5 rounded-xl text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60 shrink-0"
                  >
                    {postCommentMutation.isPending ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <Send size={14} />
                    )}
                    <span>Send</span>
                  </button>
                </div>
                {msgError && (
                  <p className="text-[11px] font-semibold text-rose-500">
                    {msgError}
                  </p>
                )}
              </form>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
