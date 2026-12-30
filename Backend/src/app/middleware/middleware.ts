import { NextFunction, Request, Response } from "express";
import { fromNodeHeaders } from "better-auth/node";
import status from "http-status";
import { Role } from "../../generated/prisma/enums";
import AppError from "../Error/AppError";
import { auth } from "../lib/auth";
import { prisma } from "../lib/prisma";
import { cashAsync } from "../shared/cashAsync";
import { IJwtPayload, verifyToken } from "../shared/jwt";

/**
 * Resolve the authenticated user from either the custom accessToken JWT
 * (Bearer header or cookie) or a Better Auth session cookie, then validate
 * the user's live role and active status directly against PostgreSQL so role
 * promotions (e.g. USER -> STAFF) and deactivations take effect immediately.
 */
export const resolveAuthenticatedUser = async (
    req: Request,
): Promise<IJwtPayload | null> => {
    const authHeader = req.headers.authorization;
    const bearerToken = authHeader?.startsWith("Bearer ")
        ? authHeader.slice(7)
        : undefined;
    const token = bearerToken || req.cookies?.accessToken;

    let candidateUserId: string | null = null;

    if (token) {
        const decoded = await verifyToken(token);
        if (decoded?.userId) {
            candidateUserId = decoded.userId;
        }
    }

    if (!candidateUserId) {
        const session = await auth.api.getSession({
            headers: fromNodeHeaders(req.headers),
        });
        if (session?.user?.id) {
            candidateUserId = session.user.id;
        }
    }

    if (!candidateUserId) {
        return null;
    }

    const dbUser = await prisma.user.findUnique({
        where: { id: candidateUserId },
        select: {
            id: true,
            email: true,
            role: true,
            isActive: true,
        },
    });

    if (!dbUser) {
        return null;
    }

    if (!dbUser.isActive) {
        throw new AppError(status.FORBIDDEN, "Your account has been deactivated");
    }

    return {
        userId: dbUser.id,
        email: dbUser.email,
        role: dbUser.role || Role.USER,
    };
};

export const middleware = (...roles: Role[]) => {
    return cashAsync(async (req: Request, _res: Response, next: NextFunction) => {
        const user = await resolveAuthenticatedUser(req);

        if (!user) {
            throw new AppError(status.UNAUTHORIZED, "Unauthorized: Invalid or missing token");
        }

        if (roles.length > 0 && !roles.includes(user.role as Role)) {
            throw new AppError(status.FORBIDDEN, "Forbidden: Insufficient permissions");
        }

        req.user = user;
        next();
    });
};
