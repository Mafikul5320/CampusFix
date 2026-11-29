import { IAuthUser, UserRole } from "@/types/auth";
import { ITicketsMeta, TicketCategory, TicketPriority, TicketStatus } from "@/types/ticket";

export interface IAdminUser extends IAuthUser {
  isActive: boolean;
  _count?: {
    assignedTickets: number;
  };
}

export interface IAdminUsersQueryParams {
  role?: UserRole | "";
  department?: string;
  isActive?: "true" | "false" | "";
  search?: string;
  page?: number;
  limit?: number;
}

export interface IAdminUsersResponse {
  users: IAdminUser[];
  meta: ITicketsMeta;
}

export interface IUpdateUserRolePayload {
  role?: UserRole;
  isActive?: boolean;
  department?: string;
  designation?: string;
}

export interface ICategoryCount {
  category: TicketCategory;
  count: number;
}

export interface IPriorityCount {
  priority: TicketPriority;
  count: number;
}

export interface IAdminRecentTicket {
  id: string;
  ticketCode: string;
  title: string;
  status: TicketStatus;
  priority: TicketPriority;
  building: string;
  createdAt: string;
}

export interface IAdminAnalytics {
  totalTickets: number;
  statusCounts: Record<TicketStatus, number>;
  categoryCounts: ICategoryCount[];
  priorityCounts: IPriorityCount[];
  recentTickets: IAdminRecentTicket[];
}
