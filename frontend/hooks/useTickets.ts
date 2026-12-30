"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ticketClientService } from "@/services/ticket.client";
import {
  IAssignTicketPayload,
  ICreateCommentPayload,
  ICreateTicketPayload,
  IPublicStats,
  IPublicTicketsResponse,
  IPublicTrackTicket,
  ITicket,
  ITicketComment,
  ITicketDetail,
  ITicketsQueryParams,
  ITicketsResponse,
  IUpdateCreditHoursPayload,
  IUpdateTicketStatusPayload,
  IVerifyTicketPayload,
} from "@/types/ticket";

export const PUBLIC_TICKETS_QUERY_KEY = ["tickets", "public"] as const;
export const PUBLIC_STATS_QUERY_KEY = ["tickets", "public-stats"] as const;
export const PUBLIC_TRACK_QUERY_KEY = ["tickets", "public-track"] as const;
export const TICKETS_QUERY_KEY = ["tickets", "list"] as const;
export const TICKET_DETAIL_QUERY_KEY = ["tickets", "detail"] as const;

export function usePublicTicketsQuery(limit = 10) {
  return useQuery<IPublicTicketsResponse, Error>({
    queryKey: [...PUBLIC_TICKETS_QUERY_KEY, limit],
    queryFn: () => ticketClientService.getPublicTickets(limit),
    staleTime: 30 * 1000,
  });
}

export function usePublicStatsQuery() {
  return useQuery<IPublicStats, Error>({
    queryKey: PUBLIC_STATS_QUERY_KEY,
    queryFn: ticketClientService.getPublicStats,
    staleTime: 30 * 1000,
  });
}

export function usePublicTrackTicketQuery(ticketCode: string | null) {
  const normalized = ticketCode?.trim().replace(/^#/, "").toUpperCase() || "";
  return useQuery<IPublicTrackTicket, Error>({
    queryKey: [...PUBLIC_TRACK_QUERY_KEY, normalized],
    queryFn: () => ticketClientService.trackPublicTicket(normalized),
    enabled: Boolean(normalized),
    retry: false,
  });
}

export function useTicketsQuery(params: ITicketsQueryParams = {}) {
  return useQuery<ITicketsResponse, Error>({
    queryKey: [...TICKETS_QUERY_KEY, params],
    queryFn: () => ticketClientService.getTickets(params),
  });
}

export function useTicketDetailQuery(
  ticketId: string | null,
  options?: { refetchInterval?: number | false }
) {
  return useQuery<ITicketDetail, Error>({
    queryKey: [...TICKET_DETAIL_QUERY_KEY, ticketId],
    queryFn: () => ticketClientService.getTicketById(ticketId as string),
    enabled: Boolean(ticketId),
    refetchInterval: options?.refetchInterval,
  });
}

export function useCreateTicketMutation() {
  const queryClient = useQueryClient();

  return useMutation<ITicket, Error, ICreateTicketPayload>({
    mutationFn: ticketClientService.createTicket,
    onSuccess: (ticket) => {
      queryClient.invalidateQueries({ queryKey: TICKETS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: PUBLIC_TICKETS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: PUBLIC_STATS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ["admin"] });
      toast.success(`Ticket #${ticket.ticketCode} created successfully!`);
    },
    onError: (err) => {
      toast.error(err.message || "Failed to create ticket");
    },
  });
}

export function useAssignTicketMutation() {
  const queryClient = useQueryClient();

  return useMutation<ITicket, Error, { id: string; payload: IAssignTicketPayload }>({
    mutationFn: ({ id, payload }) => ticketClientService.assignTicket(id, payload),
    onSuccess: (ticket) => {
      queryClient.invalidateQueries({ queryKey: TICKETS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: [...TICKET_DETAIL_QUERY_KEY, ticket.id] });
      queryClient.invalidateQueries({ queryKey: PUBLIC_TICKETS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: PUBLIC_STATS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ["admin"] });
      queryClient.invalidateQueries({ queryKey: ["certificates"] });
      toast.success(`Ticket #${ticket.ticketCode} assigned successfully`);
    },
    onError: (err) => {
      toast.error(err.message || "Failed to assign ticket");
    },
  });
}

export function useUpdateStatusMutation() {
  const queryClient = useQueryClient();

  return useMutation<
    ITicket,
    Error,
    { id: string; payload: IUpdateTicketStatusPayload }
  >({
    mutationFn: ({ id, payload }) =>
      ticketClientService.updateTicketStatus(id, payload),
    onSuccess: (ticket) => {
      queryClient.invalidateQueries({ queryKey: TICKETS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: [...TICKET_DETAIL_QUERY_KEY, ticket.id] });
      queryClient.invalidateQueries({ queryKey: PUBLIC_TICKETS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: PUBLIC_STATS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ["admin"] });
      queryClient.invalidateQueries({ queryKey: ["certificates"] });
      const readableStatus =
        ticket.status === "RESOLVED"
          ? "Awaiting Verification"
          : ticket.status
              .replace("_", " ")
              .toLowerCase()
              .replace(/\b\w/g, (ch) => ch.toUpperCase());
      toast.success(`Ticket #${ticket.ticketCode} updated to ${readableStatus}`);
    },
    onError: (err) => {
      toast.error(err.message || "Failed to update ticket status");
    },
  });
}

export function useVerifyTicketMutation() {
  const queryClient = useQueryClient();

  return useMutation<ITicket, Error, { id: string; payload: IVerifyTicketPayload }>({
    mutationFn: ({ id, payload }) => ticketClientService.verifyTicket(id, payload),
    onSuccess: (ticket) => {
      queryClient.invalidateQueries({ queryKey: TICKETS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: [...TICKET_DETAIL_QUERY_KEY, ticket.id] });
      queryClient.invalidateQueries({ queryKey: PUBLIC_TICKETS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: PUBLIC_STATS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ["admin"] });
      queryClient.invalidateQueries({ queryKey: ["certificates"] });
      toast.success(
        ticket.status === "CLOSED"
          ? `Ticket #${ticket.ticketCode} verified and closed!`
          : `Ticket #${ticket.ticketCode} reopened for follow-up.`
      );
    },
    onError: (err) => {
      toast.error(err.message || "Failed to process verification");
    },
  });
}

export function useUpdateCreditHoursMutation() {
  const queryClient = useQueryClient();

  return useMutation<
    ITicket,
    Error,
    { id: string; payload: IUpdateCreditHoursPayload }
  >({
    mutationFn: ({ id, payload }) =>
      ticketClientService.updateCreditHours(id, payload),
    onSuccess: (ticket) => {
      queryClient.invalidateQueries({ queryKey: TICKETS_QUERY_KEY });
      queryClient.invalidateQueries({
        queryKey: [...TICKET_DETAIL_QUERY_KEY, ticket.id],
      });
      queryClient.invalidateQueries({ queryKey: ["admin"] });
      queryClient.invalidateQueries({ queryKey: ["certificates"] });
      toast.success(
        `Updated #${ticket.ticketCode} credit hours to ${ticket.creditHours ?? ticket.priority}h`
      );
    },
    onError: (err) => {
      toast.error(err.message || "Failed to update credit hours");
    },
  });
}

export function usePostCommentMutation() {
  const queryClient = useQueryClient();

  return useMutation<
    ITicketComment,
    Error,
    { ticketId: string; payload: ICreateCommentPayload }
  >({
    mutationFn: ({ ticketId, payload }) =>
      ticketClientService.postComment(ticketId, payload),
    onSuccess: (_comment, vars) => {
      queryClient.invalidateQueries({
        queryKey: [...TICKET_DETAIL_QUERY_KEY, vars.ticketId],
      });
    },
    onError: (err) => {
      toast.error(err.message || "Failed to send message");
    },
  });
}
