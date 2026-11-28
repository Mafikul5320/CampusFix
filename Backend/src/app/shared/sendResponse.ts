import { Response } from "express";

interface IResponse<D> {
    httpStatusCode: number;
    success: boolean;
    message: string;
    data: D;
    meta?: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    }
};

export const sendResponse = <D>(res: Response, resData: IResponse<D>) => {
    const { httpStatusCode, success, message, data, meta } = resData;
    return res.status(httpStatusCode).json({
        success,
        message,
        data,
        meta,
    });
}