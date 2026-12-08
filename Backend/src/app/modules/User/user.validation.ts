import { z } from "zod";

const signUpSchema = z.object({
    name: z.string().trim().min(2, "Name must be at least 2 characters"),
    email: z.string().trim().email("Invalid email address"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    universityId: z.string().trim().optional(),
    phone: z.string().trim().optional(),
    department: z.string().trim().optional(),
    designation: z.string().trim().optional(),
    building: z.string().trim().optional(),
    floor: z.string().trim().optional(),
});

const signInSchema = z.object({
    email: z.string().trim().email("Invalid email address"),
    password: z.string().min(1, "Password is required"),
});

const updateProfileSchema = z
    .object({
        name: z.string().trim().min(2, "Name must be at least 2 characters").optional(),
        universityId: z.string().trim().optional(),
        phone: z.string().trim().optional(),
        department: z.string().trim().optional(),
        designation: z.string().trim().optional(),
        building: z.string().trim().optional(),
        floor: z.string().trim().optional(),
        image: z.string().url("Invalid image URL").optional(),
    })
    .refine((data) => Object.values(data).some((val) => val !== undefined), {
        message: "At least one field must be provided",
    });

export type ISignUpPayload = z.infer<typeof signUpSchema>;
export type ISignInPayload = z.infer<typeof signInSchema>;
export type IUpdateProfilePayload = z.infer<typeof updateProfileSchema>;

export const UserValidation = {
    signUpSchema,
    signInSchema,
    updateProfileSchema,
};
