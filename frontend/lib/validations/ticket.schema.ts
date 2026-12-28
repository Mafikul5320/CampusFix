import { z } from "zod";
import { TicketCategory, TicketPriority, TicketStatus } from "@/types/ticket";

export const TICKET_CATEGORIES: readonly { value: TicketCategory; label: string }[] = [
  { value: "ELECTRICAL", label: "Electrical" },
  { value: "IT_SUPPORT", label: "IT / Wi-Fi Support" },
  { value: "PLUMBING", label: "Plumbing" },
  { value: "CLEANING", label: "Cleaning" },
  { value: "FURNITURE", label: "Furniture" },
  { value: "MULTIMEDIA", label: "Multimedia / Projector" },
  { value: "HVAC", label: "AC / HVAC" },
  { value: "OTHER", label: "Other" },
] as const;

export const TICKET_PRIORITIES: readonly { value: TicketPriority; label: string }[] = [
  { value: "LOW", label: "Low" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HIGH", label: "High" },
  { value: "CRITICAL", label: "Critical" },
] as const;

export const CATEGORY_LABEL: Record<TicketCategory, string> = {
  ELECTRICAL: "Electrical",
  IT_SUPPORT: "IT / Wi-Fi",
  PLUMBING: "Plumbing",
  CLEANING: "Cleaning",
  FURNITURE: "Furniture",
  MULTIMEDIA: "Multimedia",
  HVAC: "AC / HVAC",
  OTHER: "Other",
};

export const STATUS_BADGE: Record<TicketStatus, { label: string; cls: string }> = {
  OPEN:        { label: "Open",        cls: "bg-slate-100 text-slate-700 border-slate-200" },
  ASSIGNED:    { label: "Assigned",    cls: "bg-blue-50 text-[#1E3A8A] border-blue-200/80" },
  IN_PROGRESS: { label: "In Progress", cls: "bg-[#FDF8EC] text-[#8A6518] border-[#EBD8A7]" },
  RESOLVED:    { label: "Awaiting Verification", cls: "bg-teal-50 text-teal-700 border-teal-200/80" },
  CLOSED:      { label: "Closed",      cls: "bg-emerald-50 text-emerald-700 border-emerald-200/80" },
  REOPENED:    { label: "Reopened",    cls: "bg-rose-50 text-rose-700 border-rose-200/80" },
};

export const PRIORITY_BADGE: Record<TicketPriority, { label: string; cls: string }> = {
  LOW:      { label: "Low",      cls: "bg-slate-100 text-slate-600 border-slate-200" },
  MEDIUM:   { label: "Medium",   cls: "bg-amber-50 text-amber-700 border-amber-200/80" },
  HIGH:     { label: "High",     cls: "bg-orange-50 text-orange-700 border-orange-200/80" },
  CRITICAL: { label: "Critical", cls: "bg-rose-50 text-rose-700 border-rose-200/80" },
};

export const createTicketSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Title must be at least 3 characters")
    .max(200, "Title must be under 200 characters"),
  description: z
    .string()
    .trim()
    .min(5, "Description must be at least 5 characters"),
  category: z.enum([
    "ELECTRICAL",
    "IT_SUPPORT",
    "PLUMBING",
    "CLEANING",
    "FURNITURE",
    "MULTIMEDIA",
    "HVAC",
    "OTHER",
  ]),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]),
  building: z.string().trim().min(1, "Building is required"),
  floor: z.string().trim().min(1, "Floor is required"),
  roomNumber: z.string().trim().min(1, "Room number is required"),
});

export type CreateTicketFormValues = z.infer<typeof createTicketSchema>;

export const commentSchema = z.object({
  message: z.string().trim().min(1, "Please write a message before sending"),
});

export function formatTicketLocation(building: string, floor: string, roomNumber: string): string {
  const floorLabel = floor.toLowerCase().includes("floor") ? floor : `Floor ${floor}`;
  return [building, floorLabel, roomNumber].filter(Boolean).join(" · ");
}
