import { z } from "zod";
import {
    Priority,
    TicketCategory,
    TicketStatus,
} from "../../../generated/prisma/enums";

const createTicketSchema = z.object({
    title: z.string().trim().min(3, "Title must be at least 3 characters").max(200),
    description: z.string().trim().min(5, "Description must be at least 5 characters"),
    category: z.enum(TicketCategory),
    priority: z.enum(Priority).optional().default(Priority.MEDIUM),
    building: z.string().trim().min(1, "Building is required"),
    floor: z.string().trim().min(1, "Floor is required"),
    roomNumber: z.string().trim().min(1, "Room number is required"),
    attachmentUrls: z
        .array(z.string().url("Each attachment URL must be a valid URL"))
        .optional()
        .default([]),
});

const listTicketsQuerySchema = z.object({
    status: z.enum(TicketStatus).optional(),
    priority: z.enum(Priority).optional(),
    category: z.enum(TicketCategory).optional(),
    building: z.string().trim().min(1).optional(),
    floor: z.string().trim().min(1).optional(),
    roomNumber: z.string().trim().min(1).optional(),
    rating: z
        .union([
            z.coerce.number().int().min(1).max(5),
            z.record(z.string(), z.unknown()),
        ])
        .optional(),
    search: z.string().trim().min(1).optional(),
    searchTerm: z.string().trim().min(1).optional(),
    sortBy: z.string().trim().min(1).optional(),
    sortOrder: z.enum(["asc", "desc"]).optional(),
    fields: z.string().trim().min(1).optional(),
    include: z.string().trim().min(1).optional(),
    scope: z.enum(["assigned", "reported", "all"]).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
});

const assignTicketSchema = z.object({
    staffId: z.string().trim().min(1, "Staff ID is required"),
    priority: z.enum(Priority).optional(),
    creditHours: z.coerce.number().min(0.5, "Credit hours must be at least 0.5").max(500, "Credit hours cannot exceed 500").optional(),
    note: z.string().trim().min(1).optional(),
});

const updateCreditHoursSchema = z.object({
    creditHours: z.coerce.number().min(0.5, "Credit hours must be at least 0.5").max(500, "Credit hours cannot exceed 500"),
    note: z.string().trim().min(1).optional(),
});

const updateTicketStatusSchema = z
    .object({
        status: z.enum([TicketStatus.IN_PROGRESS, TicketStatus.RESOLVED]),
        resolutionNote: z.string().trim().min(1).optional(),
        resolutionProofUrls: z
            .array(z.string().url("Each proof URL must be a valid URL"))
            .optional(),
    })
    .superRefine((data, ctx) => {
        if (data.status === TicketStatus.RESOLVED && !data.resolutionNote) {
            ctx.addIssue({
                code: "custom",
                path: ["resolutionNote"],
                message: "Resolution note is required when resolving a ticket",
            });
        }
    });

const verifyTicketSchema = z
    .object({
        action: z.enum(["APPROVE", "REJECT"]),
        rating: z.number().int().min(1).max(5).optional(),
        feedback: z.string().trim().min(1).optional(),
        rejectionReason: z.string().trim().min(1).optional(),
    })
    .superRefine((data, ctx) => {
        if (data.action === "REJECT" && !data.rejectionReason) {
            ctx.addIssue({
                code: "custom",
                path: ["rejectionReason"],
                message: "Rejection reason is required when rejecting a resolution",
            });
        }
    });

export type ICreateTicketPayload = z.infer<typeof createTicketSchema>;
export type IListTicketsQuery = z.infer<typeof listTicketsQuerySchema>;
export type IAssignTicketPayload = z.infer<typeof assignTicketSchema>;
export type IUpdateTicketStatusPayload = z.infer<typeof updateTicketStatusSchema>;
export type IVerifyTicketPayload = z.infer<typeof verifyTicketSchema>;
export type IUpdateCreditHoursPayload = z.infer<typeof updateCreditHoursSchema>;

export const TicketValidation = {
    createTicketSchema,
    listTicketsQuerySchema,
    assignTicketSchema,
    updateTicketStatusSchema,
    verifyTicketSchema,
    updateCreditHoursSchema,
};
