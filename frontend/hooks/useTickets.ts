"use client";

import { useQuery } from "@tanstack/react-query";
import { ticketClientService } from "@/services/ticket.client";
import { IPublicTicketsResponse } from "@/types/ticket";

export const PUBLIC_TICKETS_QUERY_KEY = ["tickets", "public"] as const;

export function usePublicTicketsQuery(limit = 10) {
  return useQuery<IPublicTicketsResponse, Error>({
    queryKey: [...PUBLIC_TICKETS_QUERY_KEY, limit],
    queryFn: () => ticketClientService.getPublicTickets(limit),
    staleTime: 30 * 1000,
  });
}
