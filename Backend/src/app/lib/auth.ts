import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { EnvVars } from "../../config/env";
import { prisma } from "./prisma";

export const auth = betterAuth({
    database: prismaAdapter(prisma, {
        provider: "postgresql",
    }),
    secret: EnvVars.BETTER_AUTH_SECRET,
    baseURL: EnvVars.BETTER_AUTH_URL,
    emailAndPassword: {
        enabled: true,
    },
    user: {
        additionalFields: {
            role: {
                type: "string",
                defaultValue: "USER",
                input: false,
            },
            universityId: {
                type: "string",
                required: false,
            },
            phone: {
                type: "string",
                required: false,
            },
            department: {
                type: "string",
                required: false,
            },
            designation: {
                type: "string",
                required: false,
            },
            isActive: {
                type: "boolean",
                defaultValue: true,
                input: false,
            },
        },
    },
});