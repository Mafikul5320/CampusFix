import { z } from "zod";

export const DEPARTMENT_OPTIONS = [
  "CSE",
  "EEE",
  "BBA",
  "English",
  "Law",
  "Pharmacy",
  "Architecture",
  "Textile Engineering",
  "ICT",
  "Maintenance",
  "Other",
] as const;

export const DESIGNATION_OPTIONS = ["Student", "Teacher"] as const;

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Full name must be at least 2 characters"),
  universityId: z.string().trim().optional(),
  department: z.string().trim().optional(),
  designation: z.enum(DESIGNATION_OPTIONS).optional(),
  phone: z
    .string()
    .trim()
    .refine(
      (val) => val === "" || /^[+\d\s()-]{7,20}$/.test(val),
      "Please enter a valid phone number"
    )
    .optional(),
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2, "Full name must be at least 2 characters"),
  universityId: z.string().trim().optional(),
  department: z.string().trim().optional(),
  designation: z.string().trim().optional(),
  building: z.string().trim().optional(),
  floor: z.string().trim().optional(),
  phone: z
    .string()
    .trim()
    .refine(
      (val) => val === "" || /^[+\d\s()-]{7,20}$/.test(val),
      "Please enter a valid phone number"
    )
    .optional(),
});

export type UpdateProfileFormValues = z.infer<typeof updateProfileSchema>;

export function extractZodFieldErrors<T extends Record<string, unknown>>(
  error: z.ZodError<T>
): Partial<Record<keyof T, string>> {
  const nextErrors: Partial<Record<keyof T, string>> = {};
  error.issues.forEach((issue) => {
    const key = issue.path[0] as keyof T | undefined;
    if (key && !nextErrors[key]) {
      nextErrors[key] = issue.message;
    }
  });
  return nextErrors;
}
