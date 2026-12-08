import { CookieOptions, Response } from "express";
import { signJWT, verifyJWT } from "better-auth/crypto";
import { EnvVars, isCrossSiteProduction } from "../../config/env";

export interface IJwtPayload {
    userId: string;
    email: string;
    role: string;
}

const DEFAULT_EXPIRES_IN_SECONDS = 7 * 24 * 60 * 60; // 7 days

const getAuthCookieOptions = (): CookieOptions => ({
    httpOnly: true,
    secure: isCrossSiteProduction,
    sameSite: isCrossSiteProduction ? "none" : "lax",
    path: "/",
});

export const generateToken = async (
    payload: IJwtPayload,
    expiresInSeconds: number = DEFAULT_EXPIRES_IN_SECONDS,
): Promise<string> => {
    return signJWT(payload, EnvVars.BETTER_AUTH_SECRET, expiresInSeconds);
};

export const verifyToken = async (
    token: string,
): Promise<(IJwtPayload & Record<string, unknown>) | null> => {
    const decoded = await verifyJWT(token, EnvVars.BETTER_AUTH_SECRET);
    if (!decoded) return null;
    return decoded as IJwtPayload & Record<string, unknown>;
};

export const setAuthCookie = (res: Response, token: string): void => {
    res.cookie("accessToken", token, {
        ...getAuthCookieOptions(),
        maxAge: DEFAULT_EXPIRES_IN_SECONDS * 1000,
    });
};

export const clearAuthCookie = (res: Response): void => {
    res.clearCookie("accessToken", getAuthCookieOptions());
};

/**
 * Forward Set-Cookie headers returned by Better Auth API calls onto the Express response.
 */
export const forwardAuthCookies = (res: Response, headers?: Headers | null): void => {
    if (!headers) return;
    const cookies =
        typeof headers.getSetCookie === "function"
            ? headers.getSetCookie()
            : headers.get("set-cookie")
              ? [headers.get("set-cookie") as string]
              : [];

    cookies.forEach((cookie) => {
        res.append("Set-Cookie", cookie);
    });
};
