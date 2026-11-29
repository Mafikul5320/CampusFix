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
