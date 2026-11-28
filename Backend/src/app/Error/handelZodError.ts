import z from "zod";
import { TErrorResponse, TErrorSources } from "../interface/error.interface";
import status from "http-status";

export const handelZodError = (error: z.ZodError): TErrorResponse => {

    const statusCode = status.BAD_REQUEST;
    const message = "Zod Validation Error";
    const errorSource: TErrorSources[] = [];
    

    error.issues.forEach(issue => {
        errorSource.push({
            path: issue.path.join(" =>"),
            message: issue.message
        })
    })
    return {
        success: false,
        message,
        errorSources: errorSource,
        statusCode
    }


}