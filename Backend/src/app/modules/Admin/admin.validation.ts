import { z } from "zod";
import { Role } from "../../../generated/prisma/enums";

const getUsersQuerySchema = z.object({
  role: z.enum(Role).optional(),
  department: z.string().trim().min(1).optional(),
  isActive: z.enum(["true", "false"]).optional(),
  search: z.string().trim().min(1).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

const userIdParamSchema = z.object({
  id: z.string().trim().min(1, "User ID is required"),
});

const updateUserRoleSchema = z
  .object({
    role: z.enum(Role).optional(),
    isActive: z.boolean().optional(),
    department: z.string().trim().min(1).optional(),
    designation: z.string().trim().min(1).optional(),
  })
  .refine(
    (data) => Object.values(data).some((val) => val !== undefined),
    { message: "At least one field must be provided" }
  );

export type IGetUsersQuery = z.infer<typeof getUsersQuerySchema>;
export type IUpdateUserRolePayload = z.infer<typeof updateUserRoleSchema>;

export const AdminValidation = {
  getUsersQuerySchema,
  userIdParamSchema,
  updateUserRoleSchema,
};
