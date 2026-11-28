import { NextFunction, Request, Response } from "express";
import status from "http-status";
import { ZodType } from "zod";
import AppError from "../Error/AppError";
import { cashAsync } from "../shared/cashAsync";

export const validateRequest = (schema: ZodType) => {
    return cashAsync(async (req: Request, _res: Response, next: NextFunction) => {
        const result = schema.safeParse(req.body);
        if (!result.success) {
            const message = result.error.issues
                .map((issue) => `${issue.path.join(".") || "body"}: ${issue.message}`)
                .join(", ");
            throw new AppError(status.BAD_REQUEST, message);
        }
        req.body = result.data;
        next();
    });
};
