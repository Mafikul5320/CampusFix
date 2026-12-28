"use client";

import {
  ChangeEvent,
  ClipboardEvent,
  DragEvent,
  KeyboardEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Bot,
  Camera,
  Check,
  Compass,
  FileText,
  ImagePlus,
  Loader2,
  MapPin,
  Send,
  Sparkles,
  Tag,
  Ticket,
  X,
} from "lucide-react";
import { toast } from "sonner";
import TicketReadyCard, {
  AttachedPhotoItem,
} from "@/components/ai/TicketReadyCard";
import PresetIssueIcon from "@/components/ui/PresetIssueIcon";
import { useTicketAssistantMutation } from "@/hooks/useAiAssistant";
import { useUpdateProfileMutation } from "@/hooks/useAuth";
import {
  QUICK_ISSUE_PRESETS,
  QuickIssuePreset,
} from "@/lib/constants/issue-presets";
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

function formatFileSizeKb(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = Math.round(bytes / 1024);
  if (kb >= 1024) return `${(kb / 1024).toFixed(1)} MB`;
  return `${kb} KB`;
}

function getInitialPublicMessages(): UiMessage[] {
  return [
    {
      id: "public-welcome",
      role: "assistant",
      content:
        "Pick a topic below to explore how CampusFix resolves campus issues or start your AI-assisted report.",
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
    content = `Hi ${userName}! Using ${building} · ${floor} from your profile. Share a photo or describe the issue and type the room number.`;
  } else if (building || floor) {
    content = `Hi ${userName}! Using ${building || floor} from your profile. Share a photo or describe the issue with the remaining location details.`;
  } else {
    content = `Hi ${userName}! Share a photo or describe the issue along with the building, floor, and room—or tap Quick Set above.`;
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

function getQuickActionIcon(id: QuickActionChip["id"]) {
  if (id === "lifecycle") return <Compass size={14} className="text-[#1E3A8A]" />;
  if (id === "certificates") return <Award size={14} className="text-[#8A6518]" />;
  return <Sparkles size={14} className="text-[#1E3A8A]" />;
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
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [showQuickLocation, setShowQuickLocation] = useState(false);
  const [quickBuilding, setQuickBuilding] = useState(
    () => user?.building?.trim() || ""
  );
  const [quickFloor, setQuickFloor] = useState(
    () => user?.floor?.trim() || ""
  );

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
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

  const stageImageFile = (file: File) => {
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

  const handleImageSelected = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    stageImageFile(file);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!aiMutation.isPending && e.dataTransfer.types.includes("Files")) {
      setIsDraggingFile(true);
    }
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
    setIsDraggingFile(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingFile(false);
    if (aiMutation.isPending) return;
    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile) {
      stageImageFile(droppedFile);
    }
  };

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const items = Array.from(e.clipboardData.items ?? []);
    const imageItem = items.find((item) => item.type.startsWith("image/"));
    const pastedFile = imageItem?.getAsFile();
    if (pastedFile) {
      e.preventDefault();
      stageImageFile(pastedFile);
      toast.success("Screenshot attached!");
    }
  };

  const handleRemoveStagedImage = () => {
    if (!stagedImage) return;
    URL.revokeObjectURL(stagedImage.previewUrl);
    trackedBlobUrlsRef.current.delete(stagedImage.previewUrl);
    setStagedImage(null);
  };

  const sendMessageContent = async (
    explicitText?: string,
    explicitImage?: AttachedPhotoItem | null,
    draftOverride?: Partial<IAiTicketDraft>
  ) => {
    const trimmed = (explicitText ?? inputText).trim();
    const currentTurnImage =
      explicitImage !== undefined ? explicitImage : stagedImage;
    const effectiveDraft = draftOverride ?? draft;

    if ((!trimmed && !currentTurnImage) || aiMutation.isPending) return;

    hasStartedChatRef.current = true;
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
    if (explicitText === undefined) {
      setInputText("");
    }
    if (explicitImage === undefined) {
      setStagedImage(null);
    }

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
        currentDraft: effectiveDraft,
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

  const handleSendAuthMessage = async () => {
    await sendMessageContent();
  };

  const handlePresetSelect = (preset: QuickIssuePreset) => {
    const nextDraft: Partial<IAiTicketDraft> = {
      ...draft,
      category: preset.category,
      priority: preset.priority,
    };
    setDraft(nextDraft);
    void sendMessageContent(preset.chatPrompt, null, nextDraft);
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
      content: `Your campus issue has been dispatched to operations with tracking code #${ticket.ticketCode}.`,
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

  // Mode A — Public / Unauthenticated Visitor Showcase
  if (!isAuthenticated) {
    return (
      <div className="flex-1 flex flex-col min-h-0 bg-[#F7F9FC]">
        <div className="flex-1 overflow-y-auto px-4 py-3.5 space-y-3.5">
          {/* Concierge Welcome Hero Card */}
          <div className="relative rounded-2xl bg-gradient-to-br from-[#1E40AF] via-[#1E3A8A] to-[#172554] text-white p-3.5 overflow-hidden shadow-[0_10px_24px_-12px_rgba(30,58,138,0.4)] border border-[#D4AF37]/40">
            <div className="grid-pattern absolute inset-0 opacity-30 pointer-events-none" />

            <div className="relative space-y-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FDF8EC]/15 border border-[#D4AF37]/45 px-2 py-0.5 text-[9.5px] font-extrabold uppercase tracking-wider text-[#F3DC9B]">
                <Sparkles size={10} />
                AI Campus Concierge
              </span>
              <h4 className="text-sm font-extrabold leading-snug tracking-tight">
                Snap a photo. Auto-fill and track your fix in seconds.
              </h4>
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {["Vision AI", "Quick Intake", "Live Tracking"].map((pill) => (
                  <span
                    key={pill}
                    className="rounded-md bg-white/12 border border-white/15 px-2 py-0.5 text-[9.5px] font-semibold text-slate-100"
                  >
                    {pill}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {publicMessages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[12px] leading-relaxed ${
                  msg.role === "user"
                    ? "bg-gradient-to-br from-[#1E40AF] to-[#1E3A8A] text-white rounded-br-sm shadow-xs"
                    : "bg-white border border-slate-200/85 text-slate-700 rounded-bl-sm shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
                }`}
              >
                {msg.role === "assistant" && (
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="w-4 h-4 rounded-md bg-blue-50 border border-blue-200/80 flex items-center justify-center">
                      <Bot size={10} className="text-[#1E3A8A]" />
                    </span>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#1E3A8A]">
                      CampusFix AI
                    </span>
                  </div>
                )}

                <p>{msg.content}</p>

                {msg.showLoginCta && (
                  <div className="mt-3 pt-2.5 border-t border-slate-100 flex flex-col gap-2">
                    <Link
                      href="/login"
                      onClick={onClose}
                      className="btn-primary text-white text-xs font-extrabold py-2.5 px-3.5 rounded-xl flex items-center justify-center gap-1.5"
                    >
                      <span>Login to Report with AI</span>
                      <ArrowRight size={13} />
                    </Link>
                    <Link
                      href="/register"
                      onClick={onClose}
                      className="text-center text-[11px] font-bold text-[#1E3A8A] hover:text-[#172554] py-0.5"
                    >
                      New student? Create Account
                    </Link>
                  </div>
                )}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Interactive Quick-Action Dock */}
        <div className="p-3 bg-white border-t border-slate-200/80 space-y-2 shrink-0">
          <p className="text-[9.5px] font-extrabold uppercase tracking-widest text-slate-400 px-1">
            Explore CampusFix
          </p>
          <div className="flex flex-col gap-1.5">
            {PUBLIC_QUICK_ACTIONS.map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => handlePublicChipClick(chip)}
                className="group text-left text-xs font-bold text-slate-700 hover:text-[#1E3A8A] bg-[#F7F9FC] hover:bg-blue-50/75 border border-slate-200/85 hover:border-blue-200 rounded-xl px-3 py-2 transition-all flex items-center justify-between gap-2 cursor-pointer"
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span className="w-6 h-6 rounded-lg bg-white border border-slate-200/80 flex items-center justify-center shrink-0 shadow-2xs">
                    {getQuickActionIcon(chip.id)}
                  </span>
                  <span className="truncate">{chip.label}</span>
                </span>
                <ArrowRight
                  size={13}
                  className="text-slate-400 group-hover:text-[#1E3A8A] group-hover:translate-x-0.5 transition-all shrink-0"
                />
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Mode B — Authenticated User Connected Progress Steps
  const progressSteps = [
    { label: "Photo", icon: Camera, done: attachedFiles.length > 0 },
    {
      label: "Issue",
      icon: FileText,
      done: Boolean(draft.title?.trim() && draft.description?.trim()),
    },
    {
      label: "Category",
      icon: Tag,
      done: Boolean(
        isValidCampusIssue &&
        draft.title?.trim() &&
        draft.category &&
        draft.priority
      ),
    },
    {
      label: "Location",
      icon: MapPin,
      done: Boolean(
        draft.building?.trim() &&
        draft.floor?.trim() &&
        draft.roomNumber?.trim()
      ),
    },
  ];
  const completedCount = progressSteps.filter((step) => step.done).length;
  const progressPercent = (completedCount / progressSteps.length) * 100;
  const showStarterChips =
    authMessages.length <= 1 && !aiMutation.isPending && !isReadyToSubmit;

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className="relative flex-1 flex flex-col min-h-0 bg-[#F7F9FC]"
    >
      {/* Drag-and-Drop Overlay */}
      {isDraggingFile && (
        <div className="absolute inset-3 z-30 rounded-2xl bg-[#1E3A8A]/92 backdrop-blur-md border-2 border-dashed border-[#D4AF37] flex flex-col items-center justify-center text-center p-6 pointer-events-none animate-view">
          <div className="w-12 h-12 rounded-2xl bg-white/15 border border-[#D4AF37]/50 flex items-center justify-center text-[#F3DC9B] mb-3">
            <ImagePlus size={24} />
          </div>
          <p className="text-sm font-extrabold text-white">
            Drop Campus Issue Photo
          </p>
          <p className="text-xs text-slate-200 mt-1">
            Vision AI will inspect the problem and fill your ticket
          </p>
        </div>
      )}

      {/* Telemetry Stepper & Active Location Console */}
      <div className="px-3.5 py-2.5 bg-white/95 backdrop-blur-md border-b border-slate-200/80 space-y-2 shrink-0">
        {/* Connected 4-Node Stepper */}
        <div className="relative px-1">
          <div className="absolute left-5 right-5 top-3 h-[2px] bg-slate-200/80 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#1E40AF] via-[#1E3A8A] to-[#C8A24E] transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="relative grid grid-cols-4 gap-1">
            {progressSteps.map((step) => {
              const StepIcon = step.icon;
              return (
                <div key={step.label} className="flex flex-col items-center gap-1">
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-extrabold border transition-all duration-300 ${
                      step.done
                        ? "bg-emerald-600 border-emerald-600 text-white"
                        : "bg-white border-slate-300 text-slate-500"
                    }`}
                  >
                    {step.done ? <Check size={11} /> : <StepIcon size={11} strokeWidth={1.75} />}
                  </span>
                  <span
                    className={`text-[10px] font-bold tracking-tight ${
                      step.done ? "text-emerald-700" : "text-slate-500"
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Segmented Active / Profile Default Location Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-[#F7F9FC] border border-slate-200/80 text-[10.5px]">
            <div className="flex items-center gap-1.5 min-w-0">
              <MapPin size={12} className="text-[#1E3A8A] shrink-0" />
              <div className="flex items-center gap-1 min-w-0 truncate">
                <span
                  className={`px-1.5 py-0.5 rounded-md font-bold truncate ${
                    draft.building?.trim()
                      ? "bg-blue-50 text-[#1E3A8A] border border-blue-200/75"
                      : "bg-white text-slate-400 border border-dashed border-slate-300"
                  }`}
                >
                  {draft.building?.trim() || "Building?"}
                </span>
                <span
                  className={`px-1.5 py-0.5 rounded-md font-bold truncate ${
                    draft.floor?.trim()
                      ? "bg-[#FDF8EC] text-[#8A6518] border border-[#EBD8A7]"
                      : "bg-white text-slate-400 border border-dashed border-slate-300"
                  }`}
                >
                  {draft.floor?.trim() || "Floor?"}
                </span>
                {draft.roomNumber?.trim() && (
                  <span className="px-1.5 py-0.5 rounded-md font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/80 truncate">
                    {draft.roomNumber}
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setShowQuickLocation((prev) => !prev)}
                className="px-2 py-0.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-[10px] font-extrabold text-[#1E3A8A] border border-blue-200/75 transition cursor-pointer"
              >
                {showQuickLocation
                  ? "Cancel"
                  : user?.building?.trim() && user?.floor?.trim()
                    ? "Edit Default"
                    : "Quick Set"}
              </button>

              {(!user?.building?.trim() || !user?.floor?.trim()) && (
                <Link
                  href="/dashboard?tab=profile"
                  onClick={onClose}
                  className="text-[10px] font-bold text-slate-500 hover:text-[#1E3A8A]"
                >
                  Profile
                </Link>
              )}
            </div>
          </div>

          {showQuickLocation && (
            <div className="flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-[#EFF6FF]/75 border border-blue-200/80 animate-view">
              <input
                type="text"
                value={quickBuilding}
                onChange={(e) => setQuickBuilding(e.target.value)}
                placeholder="Building (e.g. AB-1)"
                disabled={updateProfileMutation.isPending}
                className="flex-1 min-w-0 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-800 outline-none focus:border-[#1E3A8A]"
              />
              <input
                type="text"
                value={quickFloor}
                onChange={(e) => setQuickFloor(e.target.value)}
                placeholder="Floor (e.g. 3rd)"
                disabled={updateProfileMutation.isPending}
                className="w-24 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-800 outline-none focus:border-[#1E3A8A]"
              />
              <button
                type="button"
                onClick={() => void handleSaveQuickLocation()}
                disabled={updateProfileMutation.isPending}
                className="btn-primary text-white text-[10px] font-extrabold px-2.5 py-1 rounded-lg cursor-pointer shrink-0 disabled:opacity-60"
              >
                {updateProfileMutation.isPending ? "Saving..." : "Save"}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Scrollable Chat Thread */}
      <div className="flex-1 overflow-y-auto px-3.5 py-3.5 space-y-3.5">
        {authMessages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[87%] rounded-2xl px-3.5 py-2.5 text-[12px] leading-relaxed ${
                msg.role === "user"
                  ? "bg-gradient-to-br from-[#1E40AF] to-[#1E3A8A] text-white rounded-br-sm shadow-[0_6px_18px_-8px_rgba(30,58,138,0.45)]"
                  : "bg-white border border-slate-200/85 text-slate-700 rounded-bl-sm shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
              }`}
            >
              {msg.role === "assistant" && (
                <div className="flex items-center gap-1.5 mb-1">
                  <span className="w-4 h-4 rounded-md bg-blue-50 border border-blue-200/80 flex items-center justify-center">
                    <Bot size={10} className="text-[#1E3A8A]" />
                  </span>
                  <span className="text-[9.5px] font-extrabold uppercase tracking-wider text-[#1E3A8A]">
                    CampusFix AI
                  </span>
                </div>
              )}

              {msg.imagePreviewUrl && (
                <div className="relative w-48 h-32 rounded-xl overflow-hidden mb-2 border border-white/20 bg-slate-900 shadow-inner">
                  <Image
                    src={msg.imagePreviewUrl}
                    alt="Uploaded campus problem"
                    fill
                    unoptimized
                    className="object-cover"
                  />
                  <span className="absolute top-1.5 left-1.5 rounded-md bg-[#172554]/80 backdrop-blur-md px-1.5 py-0.5 text-[9px] font-bold text-[#F3DC9B] border border-white/15">
                    Issue Photo
                  </span>
                </div>
              )}

              <p className="whitespace-pre-wrap">{msg.content}</p>

              {msg.createdTicketCode && (
                <div className="mt-3 rounded-xl bg-emerald-50/75 border border-emerald-200/90 p-2.5 flex items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-emerald-700">
                      <Ticket size={12} />#{msg.createdTicketCode}
                    </span>
                    <p className="text-[10px] font-medium text-emerald-700/80">
                      Queued for Campus Operations
                    </p>
                  </div>
                  <Link
                    href="/dashboard"
                    onClick={onClose}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[10.5px] font-bold px-2.5 py-1.5 transition shrink-0"
                  >
                    <span>Dashboard</span>
                    <ArrowRight size={11} />
                  </Link>
                </div>
              )}
            </div>
          </div>
        ))}

        {/* 1-Tap Quick Issue Presets below welcome message when chat is fresh */}
        {showStarterChips && (
          <div className="space-y-1.5 pt-0.5">
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 px-1">
              Quick Issue Presets
            </p>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_ISSUE_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handlePresetSelect(preset)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white hover:bg-blue-50/75 border border-slate-200 hover:border-blue-200 px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:text-[#1E3A8A] shadow-2xs transition cursor-pointer"
                >
                  <PresetIssueIcon iconKey={preset.iconKey} size={12} className="text-[#1E3A8A]" />
                  <span>{preset.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Neural Vision Scanning Indicator */}
        {aiMutation.isPending && (
          <div className="flex justify-start animate-view">
            <div className="bg-white border border-blue-200/80 text-slate-700 rounded-2xl rounded-bl-sm px-3.5 py-2.5 text-xs shadow-xs flex items-center gap-2.5">
              <div className="flex items-center gap-0.5 h-4 px-1">
                <span className="w-1 h-3 rounded-full bg-[#1E40AF] ai-wave-bar" />
                <span
                  className="w-1 h-4 rounded-full bg-[#1E3A8A] ai-wave-bar"
                  style={{ animationDelay: "160ms" }}
                />
                <span
                  className="w-1 h-3 rounded-full bg-[#C8A24E] ai-wave-bar"
                  style={{ animationDelay: "320ms" }}
                />
              </div>
              <span className="text-[11.5px] font-bold text-slate-700">
                Inspecting &amp; extracting details...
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

      {/* Bottom Floating Glass Composer Dock */}
      <div className="p-3 bg-white/95 backdrop-blur-md border-t border-slate-200/80 space-y-2 shrink-0">
        {stagedImage && (
          <div className="flex items-center justify-between gap-2.5 bg-[#EFF6FF] text-slate-900 border border-blue-200/80 rounded-2xl px-2.5 py-2 shadow-xs animate-view">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative w-10 h-10 rounded-xl overflow-hidden border border-blue-200 shrink-0">
                <Image
                  src={stagedImage.previewUrl}
                  alt="Selected photo"
                  fill
                  unoptimized
                  className="object-cover"
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[9.5px] font-extrabold uppercase tracking-wider text-[#1E3A8A]">
                    Vision Ready
                  </span>
                  <span className="text-[9.5px] text-slate-500">
                    · {formatFileSizeKb(stagedImage.file.size)}
                  </span>
                </div>
                <p className="text-[11px] font-semibold text-slate-800 truncate">
                  {stagedImage.file.name}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleRemoveStagedImage}
              aria-label="Remove staged photo"
              className="w-6 h-6 rounded-full bg-white hover:bg-rose-50 text-slate-500 hover:text-rose-600 border border-slate-200 flex items-center justify-center cursor-pointer shrink-0 transition"
            >
              <X size={12} />
            </button>
          </div>
        )}

        <div className="rounded-2xl border border-slate-200/90 bg-[#F7F9FC] focus-within:bg-white focus-within:border-[#1E3A8A] focus-within:ring-4 focus-within:ring-blue-900/10 p-1.5 flex items-center gap-1.5 transition-all">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleImageSelected}
            disabled={aiMutation.isPending}
            className="sr-only"
          />
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleImageSelected}
            disabled={aiMutation.isPending}
            className="sr-only"
          />

          <button
            type="button"
            onClick={() => cameraInputRef.current?.click()}
            disabled={aiMutation.isPending}
            title="Take photo with camera"
            aria-label="Take photo with camera"
            className="h-9 px-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200/80 text-[#1E3A8A] inline-flex items-center gap-1 text-[11px] font-extrabold transition shrink-0 cursor-pointer disabled:opacity-50"
          >
            <Camera size={14} />
            <span>Take Photo</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={aiMutation.isPending}
            title="Choose photo from gallery (or drag & drop / paste)"
            aria-label="Choose photo from gallery"
            className="relative w-9 h-9 rounded-xl bg-white hover:bg-blue-50 border border-slate-200/80 hover:border-blue-200 text-slate-600 hover:text-[#1E3A8A] flex items-center justify-center transition shrink-0 cursor-pointer disabled:opacity-50 shadow-2xs"
          >
            <ImagePlus size={16} />
            {attachedFiles.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#1E3A8A] text-white text-[9px] font-extrabold flex items-center justify-center ring-2 ring-white">
                {attachedFiles.length}
              </span>
            )}
          </button>

          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleComposerKeyDown}
            onPaste={handlePaste}
            disabled={aiMutation.isPending}
            placeholder={
              draft.building?.trim() && draft.floor?.trim()
                ? "Type room # or paste photo..."
                : "Describe issue, drop photo, or type room..."
            }
            className="flex-1 min-w-0 bg-transparent px-2 py-1.5 text-xs font-medium text-slate-800 placeholder:text-slate-400 outline-none"
          />

          <button
            type="button"
            onClick={() => void handleSendAuthMessage()}
            disabled={aiMutation.isPending || (!inputText.trim() && !stagedImage)}
            aria-label="Send message"
            className="w-9 h-9 rounded-xl btn-primary text-white flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:transform-none"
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
