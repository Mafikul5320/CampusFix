import { NextFunction, Request, RequestHandler, Response } from "express";

export const cashAsync = (fn: RequestHandler) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            await fn(req, res, next);
        } catch (error: any) {
            const statusCode =
                typeof error?.statusCode === "number" ? error.statusCode : 500;

            res.status(statusCode).json({
                success: false,
                status: "error",
                message: error?.message || "Internal server error",
            });
        }
    };
};