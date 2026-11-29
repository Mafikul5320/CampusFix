import { IApiErrorResponse } from "@/types/auth";
import { IPublicTicket, IPublicTicketsResponse, ITicketsMeta } from "@/types/ticket";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") || "http://localhost:5000";

interface RawPublicTicketsApiResponse {
  success: boolean;
  message: string;
  data: IPublicTicket[];
  meta?: ITicketsMeta;
}

export const ticketClientService = {
  async getPublicTickets(limit = 10): Promise<IPublicTicketsResponse> {
    const params = new URLSearchParams({
      page: "1",
      limit: String(limit),
    });

    const res = await fetch(`${API_BASE_URL}/api/v1/tickets/public?${params.toString()}`, {
      method: "GET",
      cache: "no-store",
    });

    if (!res.ok) {
      let message = "Failed to load recent campus reports";
      try {
        const err = (await res.json()) as IApiErrorResponse;
        message = err?.message || err?.error || message;
      } catch {
        // Keep fallback message
      }
      throw new Error(message);
    }

    const json = (await res.json()) as RawPublicTicketsApiResponse;
    const tickets = json.data ?? [];

    return {
      tickets,
      meta: json.meta ?? {
        page: 1,
        limit,
        total: tickets.length,
        totalPages: 1,
      },
    };
  },
};
