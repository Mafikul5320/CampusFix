import { apiRequest } from "@/lib/api";
import { TicketCategory, TicketPriority } from "@/types/ticket";

export interface IAiTicketDraft {
  title: string;
  description: string;
  category: TicketCategory;
  priority: TicketPriority;
  building: string;
  floor: string;
  roomNumber: string;
}

export interface IAiChatMessage {
  role: "user" | "assistant";
  content: string;
}

export type AiDraftFieldName = keyof IAiTicketDraft;

export interface IAiTicketAssistantResponse {
  reply: string;
  isValidCampusIssue: boolean;
  draft: IAiTicketDraft;
  missingFields: AiDraftFieldName[];
  isReadyToSubmit: boolean;
}

export interface ISendToTicketAssistantPayload {
  message?: string;
  image?: File;
  history: IAiChatMessage[];
  currentDraft: Partial<IAiTicketDraft>;
}

export const aiClientService = {
  async sendToTicketAssistant(
    payload: ISendToTicketAssistantPayload
  ): Promise<IAiTicketAssistantResponse> {
    const formData = new FormData();

    if (payload.image) {
      formData.append("image", payload.image);
    }

    const trimmedMessage = payload.message?.trim();
    if (trimmedMessage) {
      formData.append("message", trimmedMessage);
    }

    formData.append("history", JSON.stringify(payload.history));
    formData.append("currentDraft", JSON.stringify(payload.currentDraft));

    const res = await apiRequest<IAiTicketAssistantResponse>(
      "/api/v1/ai/ticket-assistant",
      {
        method: "POST",
        body: formData,
      },
      "Failed to process ticket assistant request"
    );

    return res.data;
  },
};
