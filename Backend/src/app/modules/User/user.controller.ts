import { Request, Response } from "express";
import status from "http-status";
import { cashAsync } from "../../shared/cashAsync";
import { clearAuthCookie, forwardAuthCookies, setAuthCookie } from "../../shared/jwt";
import { sendResponse } from "../../shared/sendResponse";
import { UserServices } from "./user.service";

const SignUp = cashAsync(async (req: Request, res: Response) => {
    const { headers, ...data } = await UserServices.signUpService(req.body, req);
    forwardAuthCookies(res, headers);
    setAuthCookie(res, data.accessToken);

    sendResponse(res, {
        httpStatusCode: status.CREATED,
        success: true,
        message: "User registered successfully",
        data,
    });
});

const SignIn = cashAsync(async (req: Request, res: Response) => {
    const { headers, ...data } = await UserServices.signInService(req.body, req);
    forwardAuthCookies(res, headers);
    setAuthCookie(res, data.accessToken);

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "User signed in successfully",
        data,
    });
});

const SignOut = cashAsync(async (req: Request, res: Response) => {
    const { headers } = await UserServices.signOutService(req);
    forwardAuthCookies(res, headers);
    clearAuthCookie(res);

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "User signed out successfully",
        data: null,
    });
});

const GetMe = cashAsync(async (req: Request, res: Response) => {
    const user = await UserServices.getMeService(req);

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "Current user retrieved successfully",
        data: { user },
    });
});

const UpdateMe = cashAsync(async (req: Request, res: Response) => {
    const user = await UserServices.updateMeService(req.user!.userId, req.body);

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "Profile updated successfully",
        data: { user },
    });
});

export const UserControllers = {
    SignUp,
    SignIn,
    SignOut,
    GetMe,
    UpdateMe,
};
