import { Request, Response } from "express";
import status from "http-status";
import { cashAsync } from "../../shared/cashAsync";
import { setAuthCookie } from "../../shared/jwt";
import { sendResponse } from "../../shared/sendResponse";
import { UserServices } from "./user.service";

const SignUp = cashAsync(async (req: Request, res: Response) => {
    const result = await UserServices.signUpService(req.body);
    setAuthCookie(res, result.accessToken);

    sendResponse(res, {
        httpStatusCode: status.CREATED,
        success: true,
        message: "User registered successfully",
        data: result,
    });
});

const SignIn = cashAsync(async (req: Request, res: Response) => {
    const result = await UserServices.signInService(req.body);
    setAuthCookie(res, result.accessToken);

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "User signed in successfully",
        data: result,
    });
});

export const UserControllers = {
    SignUp,
    SignIn,
};
