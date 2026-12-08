"use client";

import { ChangeEvent, KeyboardEvent, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  Camera,
  CheckCircle2,
  Loader2,
  MapPin,
  Send,
  Sparkles,
  Ticket,
  X,
} from "lucide-react";
import { toast } from "sonner";
import TicketReadyCard, {
  AttachedPhotoItem,
} from "@/components/ai/TicketReadyCard";
import { useTicketAssistantMutation } from "@/hooks/useAiAssistant";
import { useUpdateProfileMutation } from "@/hooks/useAuth";
import { IAiChatMessage, IAiTicketDraft } from "@/services/ai.client";
import { IAuthUser } from "@/types/auth";
import { ITicket } from "@/types/ticket";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_ATTACHED_FILES = 5;

interface UiMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  imagePreviewUrl?: string;
  showLoginCta?: boolean;
  createdTicketCode?: string;
}

interface QuickActionChip {
  id: "lifecycle" | "certificates" | "report";
  label: string;
  answer: string;
  showLoginCta?: boolean;
}

const PUBLIC_QUICK_ACTIONS: readonly QuickActionChip[] = [
  {
    id: "lifecycle",
    label: "How does CampusFix work?",
    answer:
      "CampusFix follows a transparent 4-step lifecycle: Report (submit an issue with location & photos) -> Assign (admin routes it to campus staff) -> Fix (staff resolves with proof) -> Verify (you confirm and rate the fix).",
  },
  {
    id: "certificates",
    label: "How do I earn Volunteer Certificates?",
    answer:
      "Students can apply from the dashboard to join as Campus Support Volunteers. Every resolved ticket earns accredited priority credit hours toward verifiable Bronze (10+ hrs), Silver (25+ hrs), and Gold (50+ hrs) LinkedIn-ready certificates!",
  },
  {
    id: "report",
    label: "Report a Campus Problem with AI",
    answer:
      "To get a trackable #CF ticket code and live resolution updates, please sign in first. Once logged in, you can upload any campus issue photo and I'll auto-fill your entire ticket in seconds!",
    showLoginCta: true,
  },
];

function createMessageId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function getInitialPublicMessages(): UiMessage[] {
  return [
    {
      id: "public-welcome",
      role: "assistant",
      content:
        "Hi there! I'm CampusFix AI. Pick a quick question below to see how CampusFix works, learn about volunteer certificates, or get started with AI reporting.",
    },
  ];
}

function getProfileLocationDraft(
  user?: IAuthUser | null
): Partial<IAiTicketDraft> {
  return {
    ...(user?.building?.trim() ? { building: user.building.trim() } : {}),
    ...(user?.floor?.trim() ? { floor: user.floor.trim() } : {}),
  };
}

function getInitialAuthMessages(user?: IAuthUser | null): UiMessage[] {
  const userName = user?.name || "there";
  const building = user?.building?.trim();
  const floor = user?.floor?.trim();

  let content: string;
  if (building && floor) {
    content = `Hi ${userName}! Using your profile defaults (${building} · ${floor}). Upload a photo or describe the issue and just type the room number — or write a different building/floor anytime in chat.`;
  } else if (building || floor) {
    content = `Hi ${userName}! Using ${building || floor} from your profile. Upload a photo or describe the issue with the remaining location details (you can change anything in chat anytime).`;
  } else {
    content = `Hi ${userName}! Upload a photo of any campus problem (or describe it) along with the building, floor & room — or save your default building & floor in Profile.`;
  }

  return [
    {
      id: "auth-welcome",
      role: "assistant",
      content,
    },
  ];
}

function isFullDraft(draft: Partial<IAiTicketDraft>): draft is IAiTicketDraft {
  return Boolean(
    draft.title?.trim() &&
      draft.description?.trim() &&
      draft.category &&
      draft.priority &&
      draft.building?.trim() &&
      draft.floor?.trim() &&
      draft.roomNumber?.trim()
  );
}

interface AiChatWindowProps {
  user: IAuthUser | null | undefined;
  resetSignal: number;
  onClose: () => void;
}

export default function AiChatWindow({
  user,
  resetSignal,
  onClose,
}: AiChatWindowProps) {
  const isAuthenticated = Boolean(user);

  // Mode A state (Public Visitor)
  const [publicMessages, setPublicMessages] = useState<UiMessage[]>(
    getInitialPublicMessages
  );

  // Mode B state (Authenticated Intake)
  const [authMessages, setAuthMessages] = useState<UiMessage[]>(() =>
    getInitialAuthMessages(user)
  );
  const [turnHistoryStartIdx, setTurnHistoryStartIdx] = useState(1);
  const [draft, setDraft] = useState<Partial<IAiTicketDraft>>(() =>
    getProfileLocationDraft(user)
  );
  const [isValidCampusIssue, setIsValidCampusIssue] = useState(true);
  const [isReadyToSubmit, setIsReadyToSubmit] = useState(false);
  const [attachedFiles, setAttachedFiles] = useState<AttachedPhotoItem[]>([]);
  const [stagedImage, setStagedImage] = useState<AttachedPhotoItem | null>(null);
  const [inputText, setInputText] = useState("");
  const [showQuickLocation, setShowQuickLocation] = useState(false);
  const [quickBuilding, setQuickBuilding] = useState(
    () => user?.building?.trim() || ""
  );
  const [quickFloor, setQuickFloor] = useState(
    () => user?.floor?.trim() || ""
  );

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const trackedBlobUrlsRef = useRef<Set<string>>(new Set());
  const hasStartedChatRef = useRef(false);

  const aiMutation = useTicketAssistantMutation();
  const updateProfileMutation = useUpdateProfileMutation();

  const revokeAllTrackedUrls = () => {
    trackedBlobUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    trackedBlobUrlsRef.current.clear();
  };

  // Clean up blob object URLs on unmount
  useEffect(() => {
    const urls = trackedBlobUrlsRef.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  // Reset conversation cleanly when Reset button is clicked or auth identity changes
  useEffect(() => {
    revokeAllTrackedUrls();
    hasStartedChatRef.current = false;
    setPublicMessages(getInitialPublicMessages());
    setAuthMessages(getInitialAuthMessages(user));
    setTurnHistoryStartIdx(1);
    setDraft(getProfileLocationDraft(user));
    setIsValidCampusIssue(true);
    setIsReadyToSubmit(false);
    setAttachedFiles([]);
    setStagedImage(null);
    setInputText("");
    setShowQuickLocation(false);
    setQuickBuilding(user?.building?.trim() || "");
    setQuickFloor(user?.floor?.trim() || "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetSignal, user?.id, user?.name]);

  // Reflect updated profile building/floor defaults cleanly when no active turn is in progress
  useEffect(() => {
    setQuickBuilding(user?.building?.trim() || "");
    setQuickFloor(user?.floor?.trim() || "");
    if (hasStartedChatRef.current) return;
    setDraft(getProfileLocationDraft(user));
    setAuthMessages((prev) => {
      if (prev.length !== 1 || prev[0]?.id !== "auth-welcome") return prev;
      return getInitialAuthMessages(user);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.building, user?.floor]);

  // Auto-scroll smoothly on new messages, loading indicator, or TicketReadyCard
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [
    publicMessages.length,
    authMessages.length,
    aiMutation.isPending,
    isReadyToSubmit,
  ]);

  const handlePublicChipClick = (chip: QuickActionChip) => {
    setPublicMessages((prev) => [
      ...prev,
      {
        id: createMessageId(),
        role: "user",
        content: chip.label,
      },
      {
        id: createMessageId(),
        role: "assistant",
        content: chip.answer,
        showLoginCta: chip.showLoginCta,
      },
    ]);
  };

  const handleImageSelected = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      toast.error("Please upload a JPG, PNG, or WebP image.");
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      toast.error("Image exceeds the 5MB limit. Please choose a smaller photo.");
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    trackedBlobUrlsRef.current.add(previewUrl);

    if (stagedImage) {
      URL.revokeObjectURL(stagedImage.previewUrl);
      trackedBlobUrlsRef.current.delete(stagedImage.previewUrl);
    }

    setStagedImage({ file, previewUrl });
  };

  const handleRemoveStagedImage = () => {
    if (!stagedImage) return;
    URL.revokeObjectURL(stagedImage.previewUrl);
    trackedBlobUrlsRef.current.delete(stagedImage.previewUrl);
    setStagedImage(null);
  };

  const handleSendAuthMessage = async () => {
    const trimmed = inputText.trim();
    if ((!trimmed && !stagedImage) || aiMutation.isPending) return;

    hasStartedChatRef.current = true;
    const currentTurnImage = stagedImage;
    const historyToSend: IAiChatMessage[] = authMessages
      .slice(turnHistoryStartIdx)
      .filter((msg) => !msg.createdTicketCode)
      .map((msg) => ({
        role: msg.role,
        content: msg.content,
      }));

    const userMsg: UiMessage = {
      id: createMessageId(),
      role: "user",
      content: trimmed || "Uploaded a photo of the campus issue.",
      imagePreviewUrl: currentTurnImage?.previewUrl,
    };

    setAuthMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setStagedImage(null);

    if (currentTurnImage) {
      setAttachedFiles((prev) => {
        if (prev.length >= MAX_ATTACHED_FILES) {
          toast.info("Up to 5 photos can be stored with one ticket.");
          return prev;
        }
        return [...prev, currentTurnImage];
      });
    }

    try {
      const response = await aiMutation.mutateAsync({
        message: trimmed || undefined,
        image: currentTurnImage?.file,
        history: historyToSend,
        currentDraft: draft,
      });

      setDraft(response.draft);
      setIsValidCampusIssue(response.isValidCampusIssue);
      setIsReadyToSubmit(response.isReadyToSubmit);

      setAuthMessages((prev) => [
        ...prev,
        {
          id: createMessageId(),
          role: "assistant",
          content: response.reply,
        },
      ]);
    } catch {
      // Preserve full chat history and current draft so user can retry cleanly
      setAuthMessages((prev) => [
        ...prev,
        {
          id: createMessageId(),
          role: "assistant",
          content:
            "I couldn't reach the AI assistant just now. Your messages and details are safe — please try sending again.",
        },
      ]);
    }
  };

  const handleComposerKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void handleSendAuthMessage();
    }
  };

  const handleDraftChange = (updatedDraft: IAiTicketDraft) => {
    setDraft(updatedDraft);
    setIsReadyToSubmit(isFullDraft(updatedDraft));
  };

  const handleTicketCreated = (ticket: ITicket) => {
    const confirmationMessage: UiMessage = {
      id: createMessageId(),
      role: "assistant",
      content: `Awesome! Your campus issue has been submitted and assigned tracking code #${ticket.ticketCode}.`,
      createdTicketCode: ticket.ticketCode,
    };

    const nextMessages = [...authMessages, confirmationMessage];
    setAuthMessages(nextMessages);
    setTurnHistoryStartIdx(nextMessages.length);

    // Restore profile defaults so the user can smoothly report another issue
    hasStartedChatRef.current = false;
    setDraft(getProfileLocationDraft(user));
    setIsValidCampusIssue(true);
    setIsReadyToSubmit(false);
    setAttachedFiles([]);
  };

  const handleSaveQuickLocation = async () => {
    const cleanBuilding = quickBuilding.trim();
    const cleanFloor = quickFloor.trim();
    if (!cleanBuilding || !cleanFloor) {
      toast.error("Please enter both Building and Floor");
      return;
    }

    try {
      await updateProfileMutation.mutateAsync({
        building: cleanBuilding,
        floor: cleanFloor,
      });
      setDraft((prev) => {
        const next = {
          ...prev,
          building: cleanBuilding,
          floor: cleanFloor,
        };
        setIsReadyToSubmit(isFullDraft(next));
        return next;
      });
      setShowQuickLocation(false);
    } catch {
      // Mutation toast handles error feedback
    }
  };

  // Mode A — Public / Unauthenticated Visitor
  if (!isAuthenticated) {
    return (
      <div className="flex-1 flex flex-col min-h-0 bg-slate-50/70">
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
          {publicMessages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                  msg.role === "user"
                    ? "bg-[#050816] text-white rounded-br-md shadow-sm"
                    : "bg-white border border-slate-200/80 text-slate-700 rounded-bl-md shadow-xs"
                }`}
              >
                <p>{msg.content}</p>

                {msg.showLoginCta && (
                  <div className="mt-3 pt-2.5 border-t border-slate-100 flex flex-col gap-2">
                    <Link
                      href="/login"
                      onClick={onClose}
                      className="btn-primary text-white text-xs font-bold py-2 px-3.5 rounded-xl flex items-center justify-center gap-1.5"
                    >
                      <span>Login to Report with AI</span>
                      <ArrowRight size={13} />
                    </Link>
                    <Link
                      href="/register"
                      onClick={onClose}
                      className="text-center text-[11px] font-bold text-indigo-600 hover:text-indigo-700 py-1"
                    >
                      Create Account
                    </Link>
                  </div>
                )}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick-Action Question Chips (Zero Backend Calls) */}
        <div className="p-3.5 bg-white border-t border-slate-200/80 space-y-2 shrink-0">
          <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 px-1">
            Quick Questions
          </p>
          <div className="flex flex-col gap-1.5">
            {PUBLIC_QUICK_ACTIONS.map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => handlePublicChipClick(chip)}
                className="text-left text-xs font-semibold text-slate-700 hover:text-indigo-700 bg-slate-50 hover:bg-indigo-50/70 border border-slate-200/80 hover:border-indigo-200 rounded-xl px-3 py-2 transition flex items-center justify-between gap-2 cursor-pointer"
              >
                <span>{chip.label}</span>
                <Sparkles size={13} className="text-indigo-500 shrink-0" />
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Mode B — Authenticated User Live Progress Steps
  const progressSteps = [
    { label: "Photo", done: attachedFiles.length > 0 },
    {
      label: "Issue",
      done: Boolean(draft.title?.trim() && draft.description?.trim()),
    },
    {
      label: "Category",
      done: Boolean(
        isValidCampusIssue &&
          draft.title?.trim() &&
          draft.category &&
          draft.priority
      ),
    },
    {
      label: "Location",
      done: Boolean(
        draft.building?.trim() &&
          draft.floor?.trim() &&
          draft.roomNumber?.trim()
      ),
    },
  ];

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-slate-50/70">
      {/* Compact Live Progress Bar */}
      <div className="px-3.5 py-2 bg-white border-b border-slate-200/80 space-y-1.5 shrink-0">
        <div className="flex items-center justify-between gap-1.5">
          {progressSteps.map((step) => (
            <div
              key={step.label}
              className={`flex-1 flex items-center justify-center gap-1 py-1 px-1.5 rounded-lg text-[10px] font-bold border transition ${
                step.done
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-slate-100/80 text-slate-500 border-slate-200/70"
              }`}
            >
              <CheckCircle2
                size={11}
                className={step.done ? "text-emerald-600" : "text-slate-400"}
              />
              <span>{step.label}</span>
            </div>
          ))}
        </div>

        {/* Active / Profile Default Location Strip */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 px-2 py-1 rounded-lg bg-slate-50 border border-slate-200/70 text-[10px]">
            <span className="flex items-center gap-1 text-slate-600 font-semibold truncate">
              <MapPin size={11} className="text-indigo-500 shrink-0" />
              <span className="truncate">
                {draft.building?.trim() || "Any building"} ·{" "}
                {draft.floor?.trim() || "Any floor"}
                {draft.roomNumber?.trim() ? ` · ${draft.roomNumber}` : ""}
              </span>
            </span>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowQuickLocation((prev) => !prev)}
                className="text-[10px] font-bold text-indigo-600 hover:text-indigo-700 cursor-pointer"
              >
                {showQuickLocation
                  ? "Cancel"
                  : user?.building?.trim() && user?.floor?.trim()
                    ? "Update Default"
                    : "Quick Set"}
              </button>

              {(!user?.building?.trim() || !user?.floor?.trim()) && (
                <Link
                  href="/dashboard?tab=profile"
                  onClick={onClose}
                  className="text-[10px] font-bold text-slate-500 hover:text-indigo-700"
                >
                  Profile
                </Link>
              )}
            </div>
          </div>

          {showQuickLocation && (
            <div className="flex items-center gap-1.5 px-2 py-1.5 rounded-xl bg-indigo-50/60 border border-indigo-200/70">
              <input
                type="text"
                value={quickBuilding}
                onChange={(e) => setQuickBuilding(e.target.value)}
                placeholder="Building (e.g. AB-1)"
                disabled={updateProfileMutation.isPending}
                className="flex-1 min-w-0 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-800 outline-none focus:border-indigo-500"
              />
              <input
                type="text"
                value={quickFloor}
                onChange={(e) => setQuickFloor(e.target.value)}
                placeholder="Floor (e.g. 3rd)"
                disabled={updateProfileMutation.isPending}
                className="w-24 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-800 outline-none focus:border-indigo-500"
              />
              <button
                type="button"
                onClick={() => void handleSaveQuickLocation()}
                disabled={updateProfileMutation.isPending}
                className="btn-primary text-white text-[10px] font-bold px-2.5 py-1 rounded-lg cursor-pointer shrink-0 disabled:opacity-60"
              >
                {updateProfileMutation.isPending ? "Saving..." : "Save"}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Scrollable Chat Thread */}
      <div className="flex-1 overflow-y-auto px-3.5 py-3.5 space-y-3">
        {authMessages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[86%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                msg.role === "user"
                  ? "bg-[#050816] text-white rounded-br-md shadow-sm"
                  : "bg-white border border-slate-200/80 text-slate-700 rounded-bl-md shadow-xs"
              }`}
            >
              {msg.imagePreviewUrl && (
                <div className="relative w-44 h-28 rounded-xl overflow-hidden mb-2 border border-white/15 bg-slate-800">
                  <Image
                    src={msg.imagePreviewUrl}
                    alt="Uploaded campus problem"
                    fill
                    unoptimized
                    className="object-cover"
                  />
                </div>
              )}

              <p className="whitespace-pre-wrap">{msg.content}</p>

              {msg.createdTicketCode && (
                <div className="mt-2.5 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">
                    <Ticket size={12} />#{msg.createdTicketCode}
                  </span>
                  <Link
                    href="/dashboard"
                    onClick={onClose}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600 hover:text-indigo-700"
                  >
                    <span>Go to Dashboard</span>
                    <ArrowRight size={12} />
                  </Link>
                </div>
              )}
            </div>
          </div>
        ))}

        {aiMutation.isPending && (
          <div className="flex justify-start">
            <div className="bg-white border border-slate-200/80 text-slate-600 rounded-2xl rounded-bl-md px-3.5 py-2.5 text-xs shadow-xs flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <Bot size={12} />
              </span>
              <Loader2 size={13} className="animate-spin text-indigo-500" />
              <span className="font-medium">
                Analyzing photo & filling details...
              </span>
            </div>
          </div>
        )}

        {isReadyToSubmit && isFullDraft(draft) && !aiMutation.isPending && (
          <TicketReadyCard
            draft={draft}
            attachedFiles={attachedFiles}
            onDraftChange={handleDraftChange}
            onTicketCreated={handleTicketCreated}
          />
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Interactive Bottom Composer */}
      <div className="p-3 bg-white border-t border-slate-200/80 space-y-2 shrink-0">
        {stagedImage && (
          <div className="flex items-center justify-between gap-2 bg-indigo-50/70 border border-indigo-200/70 rounded-xl px-2.5 py-1.5">
            <div className="flex items-center gap-2 min-w-0">
              <div className="relative w-9 h-9 rounded-lg overflow-hidden border border-indigo-200 shrink-0">
                <Image
                  src={stagedImage.previewUrl}
                  alt="Selected photo"
                  fill
                  unoptimized
                  className="object-cover"
                />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-slate-800 truncate">
                  {stagedImage.file.name}
                </p>
                <p className="text-[10px] text-slate-500">
                  Ready to analyze with your message
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleRemoveStagedImage}
              aria-label="Remove staged photo"
              className="w-6 h-6 rounded-full bg-white text-slate-500 hover:text-rose-600 border border-slate-200 flex items-center justify-center cursor-pointer shrink-0"
            >
              <X size={12} />
            </button>
          </div>
        )}

        <div className="flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleImageSelected}
            disabled={aiMutation.isPending}
            className="sr-only"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={aiMutation.isPending}
            title="Attach campus problem photo"
            aria-label="Attach campus problem photo"
            className="w-9 h-9 rounded-xl border border-slate-200 bg-slate-50 hover:bg-indigo-50 hover:border-indigo-200 text-slate-600 hover:text-indigo-600 flex items-center justify-center transition shrink-0 cursor-pointer disabled:opacity-50"
          >
            <Camera size={16} />
          </button>

          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleComposerKeyDown}
            disabled={aiMutation.isPending}
            placeholder={
              draft.building?.trim() && draft.floor?.trim()
                ? "Type room number (or change building/floor)..."
                : "Type room/building or describe issue..."
            }
            className="flex-1 min-w-0 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white px-3 py-2 text-xs font-medium text-slate-800 placeholder:text-slate-400 outline-none focus:border-indigo-500 transition"
          />

          <button
            type="button"
            onClick={() => void handleSendAuthMessage()}
            disabled={aiMutation.isPending || (!inputText.trim() && !stagedImage)}
            aria-label="Send message"
            className="w-9 h-9 rounded-xl btn-primary text-white flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed disabled:transform-none"
          >
            {aiMutation.isPending ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <Send size={15} />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
