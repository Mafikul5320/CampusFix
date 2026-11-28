import { NextFunction, Request, Response } from "express";
import status from "http-status";
import { Role } from "../../generated/prisma/enums";
import AppError from "../Error/AppError";
import { cashAsync } from "../shared/cashAsync";
import { verifyToken } from "../shared/jwt";


export const middleware = (...roles: Role[]) => {
    return cashAsync(async (req: Request, _res: Response, next: NextFunction) => {
        const authHeader = req.headers.authorization;
        const bearerToken = authHeader?.startsWith("Bearer ")
            ? authHeader.slice(7)
            : undefined;
        const token = bearerToken || req.cookies?.accessToken;

        if (!token) {
            throw new AppError(status.UNAUTHORIZED, "Unauthorized: Token missing");
        }

        const decoded = await verifyToken(token);
        if (!decoded) {
            throw new AppError(status.UNAUTHORIZED, "Unauthorized: Invalid or expired token");
        }

        if (roles.length > 0 && !roles.includes(decoded.role as Role)) {
            throw new AppError(status.FORBIDDEN, "Forbidden: Insufficient permissions");
        }

        req.user = {
            userId: decoded.userId,
            email: decoded.email,
            role: decoded.role,
        };

        next();
    });
};
