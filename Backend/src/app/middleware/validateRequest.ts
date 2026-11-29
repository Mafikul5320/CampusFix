import { NextFunction, Request, Response } from "express";
import status from "http-status";
import { ZodType } from "zod";
import AppError from "../Error/AppError";
import { cashAsync } from "../shared/cashAsync";

const parseSchema = (schema: ZodType, data: unknown, fallbackLabel: string) => {
    const result = schema.safeParse(data);
    if (!result.success) {
        const message = result.error.issues
            .map((issue) => `${issue.path.join(".") || fallbackLabel}: ${issue.message}`)
            .join(", ");
        throw new AppError(status.BAD_REQUEST, message);
    }
    return result.data;
};

export const validateRequest = (schema: ZodType) => {
    return cashAsync(async (req: Request, _res: Response, next: NextFunction) => {
        req.body = parseSchema(schema, req.body, "body");
        next();
    });
};

export const validateParams = (schema: ZodType) => {
    return cashAsync(async (req: Request, _res: Response, next: NextFunction) => {
        parseSchema(schema, req.params, "params");
        next();
    });
};
