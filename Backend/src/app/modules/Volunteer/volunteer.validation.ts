import { z } from "zod";
import { ApplicationStatus } from "../../../generated/prisma/enums";

const applyVolunteerSchema = z.object({
  department: z
    .string()
    .trim()
    .min(2, "Department must be at least 2 characters"),
  skills: z
    .string()
    .trim()
    .min(5, "Skills must be at least 5 characters"),
  motivation: z
    .string()
    .trim()
    .min(15, "Motivation must be at least 15 characters"),
  idCardUrl: z
    .string()
    .trim()
    .url("ID card URL must be a valid URL")
    .optional(),
});

const getApplicationsQuerySchema = z.object({
  status: z.enum(ApplicationStatus).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

const applicationIdParamSchema = z.object({
  id: z.string().trim().min(1, "Application ID is required"),
});

const reviewApplicationSchema = z.object({
  action: z.enum(["APPROVE", "REJECT"]),
  adminNote: z.string().trim().min(1).optional(),
});

export type IApplyVolunteerPayload = z.infer<typeof applyVolunteerSchema>;
export type IGetApplicationsQuery = z.infer<typeof getApplicationsQuerySchema>;
export type IReviewApplicationPayload = z.infer<typeof reviewApplicationSchema>;

export const VolunteerValidation = {
  applyVolunteerSchema,
  getApplicationsQuerySchema,
  applicationIdParamSchema,
  reviewApplicationSchema,
};
