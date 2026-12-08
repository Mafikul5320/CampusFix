import dotenv from 'dotenv'
import status from 'http-status';
import AppError from '../app/Error/AppError';

dotenv.config();

interface Dotenv {
    DATABASE_URL: string,
    PORT: string,
    BETTER_AUTH_SECRET: string,
    BETTER_AUTH_URL: string,
    FRONTEND_URL?: string,
    BACKEND_URL?: string,
    CLOUDINARY_CLOUD_NAME?: string,
    CLOUDINARY_API_KEY?: string,
    CLOUDINARY_API_SECRET?: string,
    GEMINI_API_KEY?: string,
}

const LoadEnv = (): Dotenv => {
    const requireEnv = [
        "DATABASE_URL",
        "BETTER_AUTH_SECRET",
        "BETTER_AUTH_URL",
        "CLOUDINARY_CLOUD_NAME",
        "CLOUDINARY_API_KEY",
        "CLOUDINARY_API_SECRET",
    ]
    requireEnv.forEach((variable) => {
        if (!process.env[variable]) {
            throw new AppError(status.BAD_REQUEST, `Environment variable ${variable} is required`)
        }
    })

    if (process.env.NODE_ENV === "production" && !process.env.FRONTEND_URL) {
        console.warn("Warning: FRONTEND_URL is not set in production; cross-origin frontend requests may be blocked by CORS.")
    }

    return {
        DATABASE_URL: process.env.DATABASE_URL as string,
        PORT: process.env.PORT || "5000",
        BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET as string,
        BETTER_AUTH_URL: process.env.BETTER_AUTH_URL as string,
        FRONTEND_URL: process.env.FRONTEND_URL,
        BACKEND_URL: process.env.BACKEND_URL,
        CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME,
        CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY,
        CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET,
        GEMINI_API_KEY: process.env.GEMINI_API_KEY,
    }
}

export const isCrossSiteProduction =
    process.env.NODE_ENV === "production" || Boolean(process.env.VERCEL);

export const normalizeOrigin = (value?: string): string | undefined => {
    const trimmed = value?.trim().replace(/\/+$/, "");
    return trimmed || undefined;
};

export const parseOriginsList = (raw?: string): string[] =>
    (raw || "")
        .split(",")
        .map((origin) => normalizeOrigin(origin))
        .filter(Boolean) as string[];

export const EnvVars = LoadEnv();

const LOCALHOST_ORIGIN_REGEX = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i;
const CAMPUSFIX_VERCEL_ORIGIN_REGEX =
    /^https:\/\/[a-z0-9-]*campus-?fix[a-z0-9-]*\.vercel\.app$/i;
const TEAM_VERCEL_ORIGIN_REGEX =
    /^https:\/\/[a-z0-9-]+-mafikul5320s-projects\.vercel\.app$/i;

export const getAllowedOrigins = (): string[] => {
    const vercelOrigin = process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : undefined;
    const vercelProdOrigin = process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
        : undefined;

    return Array.from(
        new Set(
            [
                ...parseOriginsList(EnvVars.FRONTEND_URL),
                normalizeOrigin(EnvVars.BETTER_AUTH_URL),
                normalizeOrigin(EnvVars.BACKEND_URL),
                normalizeOrigin(vercelOrigin),
                normalizeOrigin(vercelProdOrigin),
                "http://localhost:3000",
            ].filter(Boolean) as string[],
        ),
    );
};

export const isAllowedOrigin = (origin?: string): boolean => {
    const normalized = normalizeOrigin(origin);
    if (!normalized) return false;

    if (getAllowedOrigins().includes(normalized)) {
        return true;
    }

    return (
        LOCALHOST_ORIGIN_REGEX.test(normalized) ||
        CAMPUSFIX_VERCEL_ORIGIN_REGEX.test(normalized) ||
        TEAM_VERCEL_ORIGIN_REGEX.test(normalized)
    );
};