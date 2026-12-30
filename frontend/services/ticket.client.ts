import { apiRequest } from "@/lib/api";
import {
  IAssignTicketPayload,
  ICreateCommentPayload,
  ICreateTicketPayload,
  IPublicStats,
  IPublicTicket,
  IPublicTicketsResponse,
  IPublicTrackTicket,
  ITicket,
  ITicketComment,
  ITicketDetail,
  ITicketsMeta,
  ITicketsQueryParams,
  ITicketsResponse,
  IUpdateCreditHoursPayload,
  IUpdateTicketStatusPayload,
  IVerifyTicketPayload,
} from "@/types/ticket";

function buildQueryString(params: Record<string, string | number | undefined>): string {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== "") {
      sp.set(key, String(val));
    }
  });
  const qs = sp.toString();
  return qs ? `?${qs}` : "";
}

export const ticketClientService = {
  async getPublicTickets(limit = 10): Promise<IPublicTicketsResponse> {
    const res = await apiRequest<IPublicTicket[], ITicketsMeta>(
      `/api/v1/tickets/public?page=1&limit=${limit}`,
      { method: "GET", cache: "no-store" },
      "Failed to load recent campus reports"
    );

    const tickets = res.data ?? [];
    return {
      tickets,
      meta: res.meta ?? {
        page: 1,
        limit,
        total: tickets.length,
        totalPages: 1,
      },
    };
  },

  async getPublicStats(): Promise<IPublicStats> {
    const res = await apiRequest<IPublicStats>(
      "/api/v1/tickets/public/stats",
      { method: "GET", cache: "no-store" },
      "Failed to load campus impact metrics"
    );
    return res.data;
  },

  async trackPublicTicket(ticketCode: string): Promise<IPublicTrackTicket> {
    const cleaned = ticketCode.trim().replace(/^#/, "").toUpperCase();
    const res = await apiRequest<IPublicTrackTicket>(
      `/api/v1/tickets/public/track/${encodeURIComponent(cleaned)}`,
      { method: "GET", cache: "no-store" },
      `Ticket #${cleaned} not found`
    );
    return res.data;
  },

  async getTickets(params: ITicketsQueryParams = {}): Promise<ITicketsResponse> {
    const qs = buildQueryString({
      status: params.status,
      priority: params.priority,
      category: params.category,
      scope: params.scope,
      search: params.search?.trim() || undefined,
      page: params.page ?? 1,
      limit: params.limit ?? 20,
      sortBy: params.sortBy,
      sortOrder: params.sortOrder,
    });

    const res = await apiRequest<ITicket[], ITicketsMeta>(
      `/api/v1/tickets${qs}`,
      { method: "GET" },
      "Failed to load tickets"
    );

    const tickets = res.data ?? [];
    return {
      tickets,
      meta: res.meta ?? {
        page: params.page ?? 1,
        limit: params.limit ?? 20,
        total: tickets.length,
        totalPages: 1,
      },
    };
  },

  async getTicketById(id: string): Promise<ITicketDetail> {
    const res = await apiRequest<ITicketDetail>(
      `/api/v1/tickets/${id}`,
      { method: "GET" },
      "Failed to load ticket details"
    );
    return res.data;
  },

  async createTicket(payload: ICreateTicketPayload): Promise<ITicket> {
    const res = await apiRequest<ITicket>(
      "/api/v1/tickets",
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
      "Failed to submit ticket"
    );
    return res.data;
  },

  async assignTicket(id: string, payload: IAssignTicketPayload): Promise<ITicket> {
    const res = await apiRequest<ITicket>(
      `/api/v1/tickets/${id}/assign`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      },
      "Failed to assign ticket"
    );
    return res.data;
  },

  async updateTicketStatus(
    id: string,
    payload: IUpdateTicketStatusPayload
  ): Promise<ITicket> {
    const res = await apiRequest<ITicket>(
      `/api/v1/tickets/${id}/status`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      },
      "Failed to update ticket status"
    );
    return res.data;
  },

  async verifyTicket(id: string, payload: IVerifyTicketPayload): Promise<ITicket> {
    const res = await apiRequest<ITicket>(
      `/api/v1/tickets/${id}/verify`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      },
      "Failed to process ticket verification"
    );
    return res.data;
  },

  async updateCreditHours(
    id: string,
    payload: IUpdateCreditHoursPayload
  ): Promise<ITicket> {
    const res = await apiRequest<ITicket>(
      `/api/v1/tickets/${id}/credit-hours`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      },
      "Failed to update ticket credit hours"
    );
    return res.data;
  },

  async getComments(ticketId: string): Promise<ITicketComment[]> {
    const res = await apiRequest<ITicketComment[]>(
      `/api/v1/tickets/${ticketId}/comments`,
      { method: "GET" },
      "Failed to load comments"
    );
    return res.data ?? [];
  },

  async postComment(
    ticketId: string,
    payload: ICreateCommentPayload
  ): Promise<ITicketComment> {
    const res = await apiRequest<ITicketComment>(
      `/api/v1/tickets/${ticketId}/comments`,
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
      "Failed to send comment"
    );
    return res.data;
  },
};
