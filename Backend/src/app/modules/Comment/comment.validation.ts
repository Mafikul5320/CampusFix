import { z } from "zod";

const ticketIdParamSchema = z.object({
  ticketId: z.uuid("Invalid ticket ID"),
});

const createCommentSchema = z.object({
  message: z.string().trim().min(1, "Message is required"),
  attachmentUrl: z.url("Invalid attachment URL").optional(),
});

export type ICreateCommentPayload = z.infer<typeof createCommentSchema>;

export const CommentValidation = {
  ticketIdParamSchema,
  createCommentSchema,
};
