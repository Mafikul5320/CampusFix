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
  Camera,
  Check,
  Compass,
  ImagePlus,
  Loader2,
  MapPin,
  Send,
  Sparkles,
  Ticket,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { AiBotMascotSvg } from "@/components/ai/AiOrbLauncher";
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

const QUICK_STARTER_PROMPTS = [
  "Broken ceiling fan",
  "Projector not working",
  "Wi-Fi down in room",
] as const;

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
    content = `Hi ${userName}! Using your profile defaults (${building} · ${floor}). Snap or drop a photo of the problem and just type the room number — or mention any other location in chat.`;
  } else if (building || floor) {
    content = `Hi ${userName}! Using ${building || floor} from your profile. Upload a photo or describe the issue with the remaining location details (you can change anything in chat anytime).`;
  } else {
    content = `Hi ${userName}! Drop or upload a photo of any campus problem along with the building, floor & room — or tap Quick Set above so you only need the room number next time.`;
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
  if (id === "lifecycle") return <Compass size={14} className="text-cyan-600" />;
  if (id === "certificates") return <Award size={14} className="text-amber-500" />;
  return <Sparkles size={14} className="text-indigo-600" />;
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
    explicitImage?: AttachedPhotoItem | null
  ) => {
    const trimmed = (explicitText ?? inputText).trim();
    const currentTurnImage =
      explicitImage !== undefined ? explicitImage : stagedImage;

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

  const handleSendAuthMessage = async () => {
    await sendMessageContent();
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
      <div className="flex-1 flex flex-col min-h-0 bg-gradient-to-b from-slate-50 via-white to-slate-50/70">
        <div className="flex-1 overflow-y-auto px-4 py-3.5 space-y-3.5">
          {/* Concierge Welcome Hero Card */}
          <div className="relative rounded-2xl bg-gradient-to-br from-[#050816] via-[#0B122E] to-[#0F1B44] text-white p-3.5 overflow-hidden shadow-md border border-indigo-400/20">
            <div className="ai-dot-grid absolute inset-0 opacity-35 pointer-events-none" />
            <div className="absolute -right-8 -top-8 w-28 h-28 rounded-full bg-cyan-400/20 blur-2xl pointer-events-none" />

            <div className="relative space-y-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-cyan-400/15 border border-cyan-300/30 px-2 py-0.5 text-[9.5px] font-extrabold uppercase tracking-wider text-cyan-300">
                <Sparkles size={10} />
                AI Campus Concierge
              </span>
              <h4 className="text-sm font-extrabold leading-snug tracking-tight">
                Snap a photo. Auto-fill and track your fix in seconds.
              </h4>
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {["Vision AI", "Instant Triage", "Live SLA"].map((pill) => (
                  <span
                    key={pill}
                    className="rounded-md bg-white/10 border border-white/10 px-2 py-0.5 text-[9.5px] font-semibold text-slate-200"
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
                    ? "bg-gradient-to-br from-[#050816] to-[#111936] text-white rounded-br-sm shadow-sm"
                    : "bg-white border border-slate-200/80 text-slate-700 rounded-bl-sm shadow-xs"
                }`}
              >
                {msg.role === "assistant" && (
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="w-4 h-4 rounded-md bg-indigo-50 border border-indigo-200/70 flex items-center justify-center">
                      <Sparkles size={9} className="text-indigo-600" />
                    </span>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-600">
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
                      className="text-center text-[11px] font-bold text-indigo-600 hover:text-indigo-700 py-0.5"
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
                className="group text-left text-xs font-bold text-slate-700 hover:text-indigo-700 bg-slate-50/90 hover:bg-indigo-50/70 border border-slate-200/80 hover:border-indigo-300/80 rounded-xl px-3 py-2 transition-all flex items-center justify-between gap-2 cursor-pointer"
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span className="w-6 h-6 rounded-lg bg-white border border-slate-200/80 flex items-center justify-center shrink-0 shadow-2xs">
                    {getQuickActionIcon(chip.id)}
                  </span>
                  <span className="truncate">{chip.label}</span>
                </span>
                <ArrowRight
                  size={13}
                  className="text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-all shrink-0"
                />
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Mode B — Authenticated User Connected Telemetry Steps
  const progressSteps = [
    { label: "Photo", done: attachedFiles.length > 0 },
    {
      label: "Issue",
      done: Boolean(draft.title?.trim() && draft.description?.trim()),
    },
    {
      label: "Type",
      done: Boolean(
        isValidCampusIssue &&
          draft.title?.trim() &&
          draft.category &&
          draft.priority
      ),
    },
    {
      label: "Room",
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
      className="relative flex-1 flex flex-col min-h-0 bg-gradient-to-b from-slate-50 via-[#F8FAFC] to-white"
    >
      {/* Drag-and-Drop Overlay */}
      {isDraggingFile && (
        <div className="absolute inset-3 z-30 rounded-2xl bg-[#050816]/90 backdrop-blur-md border-2 border-dashed border-cyan-400 flex flex-col items-center justify-center text-center p-6 pointer-events-none animate-view">
          <div className="w-12 h-12 rounded-2xl bg-cyan-400/15 border border-cyan-300/40 flex items-center justify-center text-cyan-300 mb-3">
            <ImagePlus size={24} />
          </div>
          <p className="text-sm font-extrabold text-white">
            Drop Campus Issue Photo
          </p>
          <p className="text-xs text-slate-300 mt-1">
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
              className="h-full bg-gradient-to-r from-indigo-500 via-blue-500 to-emerald-400 transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="relative grid grid-cols-4 gap-1">
            {progressSteps.map((step, index) => (
              <div key={step.label} className="flex flex-col items-center gap-1">
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-extrabold border transition-all duration-300 ${
                    step.done
                      ? "bg-emerald-500 border-emerald-500 text-white shadow-[0_0_12px_rgba(16,185,129,0.45)]"
                      : "bg-white border-slate-300 text-slate-400"
                  }`}
                >
                  {step.done ? <Check size={11} /> : index + 1}
                </span>
                <span
                  className={`text-[10px] font-bold tracking-tight ${
                    step.done ? "text-emerald-700" : "text-slate-500"
                  }`}
                >
                  {step.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Segmented Active / Profile Default Location Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-slate-50/90 border border-slate-200/80 text-[10.5px]">
            <div className="flex items-center gap-1.5 min-w-0">
              <MapPin size={12} className="text-indigo-500 shrink-0" />
              <div className="flex items-center gap-1 min-w-0 truncate">
                <span
                  className={`px-1.5 py-0.5 rounded-md font-bold truncate ${
                    draft.building?.trim()
                      ? "bg-indigo-50 text-indigo-700 border border-indigo-200/70"
                      : "bg-white text-slate-400 border border-dashed border-slate-300"
                  }`}
                >
                  {draft.building?.trim() || "Building?"}
                </span>
                <span
                  className={`px-1.5 py-0.5 rounded-md font-bold truncate ${
                    draft.floor?.trim()
                      ? "bg-blue-50 text-blue-700 border border-blue-200/70"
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
                className="px-2 py-0.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-[10px] font-extrabold text-indigo-700 border border-indigo-200/70 transition cursor-pointer"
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
                  className="text-[10px] font-bold text-slate-500 hover:text-indigo-700"
                >
                  Profile
                </Link>
              )}
            </div>
          </div>

          {showQuickLocation && (
            <div className="flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-indigo-50/70 border border-indigo-200/80 animate-view">
              <input
                type="text"
                value={quickBuilding}
                onChange={(e) => setQuickBuilding(e.target.value)}
                placeholder="Building (e.g. AB-1)"
                disabled={updateProfileMutation.isPending}
                className="flex-1 min-w-0 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-800 outline-none focus:border-indigo-500"
              />
              <input
                type="text"
                value={quickFloor}
                onChange={(e) => setQuickFloor(e.target.value)}
                placeholder="Floor (e.g. 3rd)"
                disabled={updateProfileMutation.isPending}
                className="w-24 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-800 outline-none focus:border-indigo-500"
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
                  ? "bg-gradient-to-br from-[#050816] via-[#0B122B] to-[#131E46] text-white rounded-br-sm shadow-[0_10px_26px_-12px_rgba(5,8,22,0.7)] border border-indigo-400/20"
                  : "bg-white border border-slate-200/85 text-slate-700 rounded-bl-sm shadow-[0_6px_20px_-14px_rgba(15,23,42,0.22)]"
              }`}
            >
              {msg.role === "assistant" && (
                <div className="flex items-center gap-1.5 mb-1">
                  <span className="w-4 h-4 rounded-md bg-slate-900 flex items-center justify-center border border-indigo-400/40">
                    <AiBotMascotSvg idPrefix={`msg-${msg.id}`} size={11} />
                  </span>
                  <span className="text-[9.5px] font-extrabold uppercase tracking-wider text-indigo-600">
                    CampusFix AI
                  </span>
                </div>
              )}

              {msg.imagePreviewUrl && (
                <div className="relative w-48 h-32 rounded-xl overflow-hidden mb-2 border border-white/15 bg-slate-900 shadow-inner">
                  <Image
                    src={msg.imagePreviewUrl}
                    alt="Uploaded campus problem"
                    fill
                    unoptimized
                    className="object-cover"
                  />
                  <span className="absolute top-1.5 left-1.5 rounded-md bg-black/60 backdrop-blur-md px-1.5 py-0.5 text-[9px] font-bold text-cyan-200 border border-white/15">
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

        {/* Neural Vision Scanning Indicator */}
        {aiMutation.isPending && (
          <div className="flex justify-start animate-view">
            <div className="bg-white border border-indigo-200/80 text-slate-700 rounded-2xl rounded-bl-sm px-3.5 py-2.5 text-xs shadow-sm flex items-center gap-2.5">
              <div className="flex items-center gap-0.5 h-4 px-1">
                <span className="w-1 h-3 rounded-full bg-indigo-500 ai-wave-bar" />
                <span
                  className="w-1 h-4 rounded-full bg-blue-500 ai-wave-bar"
                  style={{ animationDelay: "160ms" }}
                />
                <span
                  className="w-1 h-3 rounded-full bg-cyan-400 ai-wave-bar"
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
        {showStarterChips && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {QUICK_STARTER_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => void sendMessageContent(prompt, null)}
                className="whitespace-nowrap rounded-full bg-slate-100/90 hover:bg-indigo-50 border border-slate-200/80 hover:border-indigo-200 px-2.5 py-1 text-[10.5px] font-bold text-slate-600 hover:text-indigo-700 transition cursor-pointer shrink-0"
              >
                {prompt}
              </button>
            ))}
          </div>
        )}

        {stagedImage && (
          <div className="flex items-center justify-between gap-2.5 bg-[#050816] text-white border border-indigo-400/30 rounded-2xl px-2.5 py-2 shadow-md animate-view">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative w-10 h-10 rounded-xl overflow-hidden border border-white/20 shrink-0">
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
                  <span className="text-[9.5px] font-extrabold uppercase tracking-wider text-cyan-300">
                    Vision Ready
                  </span>
                  <span className="text-[9.5px] text-slate-400">
                    · {formatFileSizeKb(stagedImage.file.size)}
                  </span>
                </div>
                <p className="text-[11px] font-semibold text-slate-100 truncate">
                  {stagedImage.file.name}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleRemoveStagedImage}
              aria-label="Remove staged photo"
              className="w-6 h-6 rounded-full bg-white/10 hover:bg-rose-500/30 text-slate-300 hover:text-white border border-white/15 flex items-center justify-center cursor-pointer shrink-0 transition"
            >
              <X size={12} />
            </button>
          </div>
        )}

        <div className="rounded-2xl border border-slate-200/90 bg-slate-50/85 focus-within:bg-white focus-within:border-indigo-400 focus-within:ring-4 focus-within:ring-indigo-500/10 p-1.5 flex items-center gap-1.5 transition-all">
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
            title="Attach campus problem photo (or drag & drop / paste)"
            aria-label="Attach campus problem photo"
            className="relative w-9 h-9 rounded-xl bg-white hover:bg-indigo-50 border border-slate-200/80 hover:border-indigo-200 text-slate-600 hover:text-indigo-600 flex items-center justify-center transition shrink-0 cursor-pointer disabled:opacity-50 shadow-2xs"
          >
            <Camera size={16} />
            {attachedFiles.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-indigo-600 text-white text-[9px] font-extrabold flex items-center justify-center ring-2 ring-white">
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
