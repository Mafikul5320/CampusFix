import status from "http-status";
import { z } from "zod";
import AppError from "../../Error/AppError";

const historyMessageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().trim(),
});

const optionalDraftString = z
  .string()
  .nullish()
  .transform((value) => (value ?? "").trim());

const ticketDraftSchema = z.object({
  title: optionalDraftString.default(""),
  description: optionalDraftString.default(""),
  category: optionalDraftString.default(""),
  priority: optionalDraftString.default(""),
  building: optionalDraftString.default(""),
  floor: optionalDraftString.default(""),
  roomNumber: optionalDraftString.default(""),
});

export type AiHistoryMessage = z.infer<typeof historyMessageSchema>;
export type TicketDraftInput = z.infer<typeof ticketDraftSchema>;

export interface ParsedTicketAssistantInput {
  message: string;
  history: AiHistoryMessage[];
  currentDraft: TicketDraftInput;
  imageFile?: Express.Multer.File;
}

const safeJsonParse = <T>(
  rawValue: unknown,
  fallback: T,
  fieldName: string
): unknown => {
  if (rawValue === undefined || rawValue === null) {
    return fallback;
  }

  if (typeof rawValue === "string") {
    const trimmed = rawValue.trim();
    if (!trimmed || trimmed === "undefined" || trimmed === "null") {
      return fallback;
    }

    try {
      return JSON.parse(trimmed);
    } catch {
      throw new AppError(
        status.BAD_REQUEST,
        `Invalid JSON format for "${fieldName}"`
      );
    }
  }

  return rawValue;
};

const formatZodIssues = (issues: z.ZodIssue[]): string =>
  issues
    .map((issue) => `${issue.path.join(".") || "body"}: ${issue.message}`)
    .join(", ");

const parseTicketAssistantInput = (
  rawBody: unknown,
  imageFile?: Express.Multer.File
): ParsedTicketAssistantInput => {
  const body =
    rawBody && typeof rawBody === "object"
      ? (rawBody as Record<string, unknown>)
      : {};

  const message =
    typeof body.message === "string" ? body.message.trim() : "";

  if (!imageFile && !message) {
    throw new AppError(
      status.BAD_REQUEST,
      "Please provide a message or upload an image"
    );
  }

  const rawHistory = safeJsonParse(body.history, [], "history");
  const parsedHistory = z.array(historyMessageSchema).safeParse(rawHistory);
  if (!parsedHistory.success) {
    throw new AppError(
      status.BAD_REQUEST,
      `Invalid history: ${formatZodIssues(parsedHistory.error.issues)}`
    );
  }

  const rawDraft = safeJsonParse(body.currentDraft, {}, "currentDraft");
  const parsedDraft = ticketDraftSchema.safeParse(rawDraft);
  if (!parsedDraft.success) {
    throw new AppError(
      status.BAD_REQUEST,
      `Invalid currentDraft: ${formatZodIssues(parsedDraft.error.issues)}`
    );
  }

  return {
    message,
    history: parsedHistory.data.filter((item) => item.content.length > 0),
    currentDraft: parsedDraft.data,
    imageFile,
  };
};

export const AiValidation = {
  parseTicketAssistantInput,
};
