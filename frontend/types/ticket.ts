import { IAuthUser } from "@/types/auth";

export type TicketCategory =
  | "ELECTRICAL"
  | "IT_SUPPORT"
  | "PLUMBING"
  | "CLEANING"
  | "FURNITURE"
  | "MULTIMEDIA"
  | "HVAC"
  | "OTHER";

export type TicketPriority = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export type TicketStatus =
  | "OPEN"
  | "ASSIGNED"
  | "IN_PROGRESS"
  | "RESOLVED"
  | "CLOSED"
  | "REOPENED";

export interface IPublicTicketUser {
  id: string;
  name: string;
  department?: string | null;
  designation?: string | null;
  role: string;
}

export interface IPublicTicket {
  id: string;
  ticketCode: string;
  title: string;
  description: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  building: string;
  floor: string;
  roomNumber: string;
  createdAt: string;
  updatedAt: string;
  assignedAt?: string | null;
  resolvedAt?: string | null;
  closedAt?: string | null;
  reporter: IPublicTicketUser;
  assignedStaff?: IPublicTicketUser | null;
}

export interface ITicket {
  id: string;
  ticketCode: string;
  title: string;
  description: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  creditHours?: number;
  building: string;
  floor: string;
  roomNumber: string;
  attachmentUrls: string[];
  resolutionNote?: string | null;
  resolutionProofUrls: string[];
  rejectionReason?: string | null;
  rating?: number | null;
  feedback?: string | null;
  reporterId: string;
  assignedStaffId?: string | null;
  assignedAt?: string | null;
  resolvedAt?: string | null;
  closedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  reporter: IAuthUser;
  assignedStaff?: IAuthUser | null;
}

export interface ITicketHistoryItem {
  id: string;
  ticketId: string;
  changedById: string;
  oldStatus?: TicketStatus | null;
  newStatus: TicketStatus;
  note?: string | null;
  createdAt: string;
  changedBy: IAuthUser;
}

export interface ITicketComment {
  id: string;
  ticketId: string;
  authorId: string;
  message: string;
  attachmentUrl?: string | null;
  createdAt: string;
  updatedAt: string;
  author: IAuthUser;
}

export interface ITicketDetail extends ITicket {
  history: ITicketHistoryItem[];
  comments: ITicketComment[];
}

export interface ITicketsMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface IPublicTicketsResponse {
  tickets: IPublicTicket[];
  meta: ITicketsMeta;
}

export interface IPublicBuildingStat {
  building: string;
  total: number;
  resolved: number;
}

export interface IPublicCategoryStat {
  category: TicketCategory;
  count: number;
}

export interface IPublicStats {
  totalTickets: number;
  resolvedCount: number;
  activeCount: number;
  openCount: number;
  resolutionRate: number;
  averageRating: number | null;
  ratedCount: number;
  avgResolutionHours: number | null;
  buildingStats: IPublicBuildingStat[];
  categoryStats: IPublicCategoryStat[];
}

export interface IPublicTrackHistoryItem {
  id: string;
  oldStatus?: TicketStatus | null;
  newStatus: TicketStatus;
  note?: string | null;
  createdAt: string;
  changedBy: IPublicTicketUser;
}

export interface IPublicTrackTicket extends IPublicTicket {
  rating?: number | null;
  history: IPublicTrackHistoryItem[];
}

export interface ITicketsResponse {
  tickets: ITicket[];
  meta: ITicketsMeta;
}

export interface ITicketsQueryParams {
  status?: TicketStatus | "";
  priority?: TicketPriority | "";
  category?: TicketCategory | "";
  scope?: "assigned" | "reported" | "all";
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export interface ICreateTicketPayload {
  title: string;
  description: string;
  category: TicketCategory;
  priority?: TicketPriority;
  building: string;
  floor: string;
  roomNumber: string;
  attachmentUrls?: string[];
}

export interface IAssignTicketPayload {
  staffId: string;
  priority?: TicketPriority;
  creditHours?: number;
  note?: string;
}

export interface IUpdateCreditHoursPayload {
  creditHours: number;
  note?: string;
}

export interface IUpdateTicketStatusPayload {
  status: "IN_PROGRESS" | "RESOLVED";
  resolutionNote?: string;
  resolutionProofUrls?: string[];
}

export interface IVerifyTicketPayload {
  action: "APPROVE" | "REJECT";
  rating?: number;
  feedback?: string;
  rejectionReason?: string;
}

export interface ICreateCommentPayload {
  message: string;
  attachmentUrl?: string;
}
