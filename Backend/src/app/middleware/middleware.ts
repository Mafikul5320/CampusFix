import { NextFunction, Request, Response } from "express";
import { fromNodeHeaders } from "better-auth/node";
import status from "http-status";
import { Role } from "../../generated/prisma/enums";
import AppError from "../Error/AppError";
import { auth } from "../lib/auth";
import { cashAsync } from "../shared/cashAsync";
import { IJwtPayload, verifyToken } from "../shared/jwt";

/**
 * Resolve the authenticated user from either the custom accessToken JWT
 * (Bearer header or cookie) or a Better Auth session cookie.
 */
export const resolveAuthenticatedUser = async (
    req: Request,
): Promise<IJwtPayload | null> => {
    const authHeader = req.headers.authorization;
    const bearerToken = authHeader?.startsWith("Bearer ")
        ? authHeader.slice(7)
        : undefined;
    const token = bearerToken || req.cookies?.accessToken;

    if (token) {
        const decoded = await verifyToken(token);
        if (decoded) {
            return {
                userId: decoded.userId,
                email: decoded.email,
                role: decoded.role,
            };
        }
    }

    const session = await auth.api.getSession({
        headers: fromNodeHeaders(req.headers),
    });
    if (!session?.user) {
        return null;
    }

    const sessionUser = session.user as typeof session.user & {
        role?: string;
        isActive?: boolean;
    };

    if (sessionUser.isActive === false) {
        throw new AppError(status.FORBIDDEN, "Your account has been deactivated");
    }

    return {
        userId: sessionUser.id,
        email: sessionUser.email,
        role: sessionUser.role || Role.USER,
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
