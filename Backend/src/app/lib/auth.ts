import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { EnvVars } from "../../config/env";
import { prisma } from "./prisma";

const backendUrl = EnvVars.BACKEND_URL || `http://localhost:${EnvVars.PORT || 5000}`;
const trustedOrigins = Array.from(
    new Set(
        [
            EnvVars.FRONTEND_URL,
            EnvVars.BETTER_AUTH_URL,
            "http://localhost:3000",
            backendUrl,
        ].filter(Boolean) as string[],
    ),
);

export const auth = betterAuth({
    database: prismaAdapter(prisma, {
        provider: "postgresql",
    }),
    secret: EnvVars.BETTER_AUTH_SECRET,
    baseURL: backendUrl,
    basePath: "/api/v1/auth",
    trustedOrigins,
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