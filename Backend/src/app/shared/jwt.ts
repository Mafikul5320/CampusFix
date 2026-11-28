import { Response } from "express";
import { signJWT, verifyJWT } from "better-auth/crypto";
import { EnvVars } from "../../config/env";

export interface IJwtPayload {
    userId: string;
    email: string;
    role: string;
}

const DEFAULT_EXPIRES_IN_SECONDS = 7 * 24 * 60 * 60; // 7 days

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
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: DEFAULT_EXPIRES_IN_SECONDS * 1000,
    });
};
