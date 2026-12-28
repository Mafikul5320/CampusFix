import { TicketCategory, TicketPriority } from "@/types/ticket";

export type PresetIconKey = "electrical" | "multimedia" | "wifi" | "plumbing";

export interface QuickIssuePreset {
  id: string;
  iconKey: PresetIconKey;
  label: string;
  category: TicketCategory;
  priority: TicketPriority;
  suggestedTitle: string;
  chatPrompt: string;
}

export const QUICK_ISSUE_PRESETS: readonly QuickIssuePreset[] = [
  {
    id: "fan-light",
    iconKey: "electrical",
    label: "Fan / Light Issue",
    category: "ELECTRICAL",
    priority: "MEDIUM",
    suggestedTitle: "Ceiling fan or classroom light not working",
    chatPrompt: "Ceiling fan or light is not working properly.",
  },
  {
    id: "projector",
    iconKey: "multimedia",
    label: "Projector / Multimedia",
    category: "MULTIMEDIA",
    priority: "HIGH",
    suggestedTitle: "Classroom projector or audio system malfunctioning",
    chatPrompt: "Classroom projector or multimedia system is not working.",
  },
  {
    id: "wifi-pc",
    iconKey: "wifi",
    label: "Wi-Fi / Lab PC",
    category: "IT_SUPPORT",
    priority: "MEDIUM",
    suggestedTitle: "Campus Wi-Fi or lab workstation connectivity issue",
    chatPrompt: "Campus Wi-Fi or lab PC is down or having connectivity issues.",
  },
  {
    id: "plumbing",
    iconKey: "plumbing",
    label: "Plumbing / Water Leak",
    category: "PLUMBING",
    priority: "HIGH",
    suggestedTitle: "Water leak or washroom plumbing issue",
    chatPrompt: "There is a water leak or plumbing issue that needs attention.",
  },
] as const;
