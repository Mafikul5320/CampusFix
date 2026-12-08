"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  aiClientService,
  IAiTicketAssistantResponse,
  ISendToTicketAssistantPayload,
} from "@/services/ai.client";

export function useTicketAssistantMutation() {
  return useMutation<
    IAiTicketAssistantResponse,
    Error,
    ISendToTicketAssistantPayload
  >({
    mutationFn: aiClientService.sendToTicketAssistant,
    onError: (err) => {
      toast.error(err.message || "AI assistant could not analyze your request");
    },
  });
}
