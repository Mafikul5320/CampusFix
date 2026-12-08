import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import {
    EnvVars,
    getAllowedOrigins,
    isAllowedOrigin,
    isCrossSiteProduction,
    normalizeOrigin,
} from "../../config/env";
import { prisma } from "./prisma";

const vercelOrigin = process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : undefined;

const backendUrl =
    normalizeOrigin(EnvVars.BACKEND_URL) ||
    vercelOrigin ||
    `http://localhost:${EnvVars.PORT || 5000}`;

const staticTrustedOrigins = Array.from(
    new Set([...getAllowedOrigins(), backendUrl].filter(Boolean)),
);

export const auth = betterAuth({
    database: prismaAdapter(prisma, {
        provider: "postgresql",
    }),
    secret: EnvVars.BETTER_AUTH_SECRET,
    baseURL: backendUrl,
    basePath: "/api/v1/auth",
    trustedOrigins: (request) => {
        const reqOrigin = normalizeOrigin(
            request?.headers.get("origin") ?? undefined,
        );
        if (reqOrigin && isAllowedOrigin(reqOrigin)) {
            return Array.from(new Set([...staticTrustedOrigins, reqOrigin]));
        }
        return staticTrustedOrigins;
    },
    emailAndPassword: {
        enabled: true,
    },
    advanced: {
        useSecureCookies: isCrossSiteProduction,
        defaultCookieAttributes: {
            httpOnly: true,
            secure: isCrossSiteProduction,
            sameSite: isCrossSiteProduction ? "none" : "lax",
            path: "/",
        },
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
            building: {
                type: "string",
                required: false,
            },
            floor: {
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