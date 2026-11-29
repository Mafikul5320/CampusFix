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
  OPEN:        { label: "Open",        cls: "bg-sky-50 text-sky-700 border-sky-200" },
  ASSIGNED:    { label: "Assigned",    cls: "bg-indigo-50 text-indigo-700 border-indigo-200" },
  IN_PROGRESS: { label: "In Progress", cls: "bg-amber-50 text-amber-700 border-amber-200" },
  RESOLVED:    { label: "Resolved",    cls: "bg-teal-50 text-teal-700 border-teal-200" },
  CLOSED:      { label: "Closed",      cls: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  REOPENED:    { label: "Reopened",    cls: "bg-rose-50 text-rose-700 border-rose-200" },
};

export const PRIORITY_BADGE: Record<TicketPriority, { label: string; cls: string }> = {
  LOW:      { label: "Low",      cls: "bg-slate-100 text-slate-600 border-slate-200" },
  MEDIUM:   { label: "Medium",   cls: "bg-amber-50 text-amber-700 border-amber-200" },
  HIGH:     { label: "High",     cls: "bg-orange-50 text-orange-700 border-orange-200" },
  CRITICAL: { label: "Critical", cls: "bg-rose-600 text-white border-rose-600" },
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
