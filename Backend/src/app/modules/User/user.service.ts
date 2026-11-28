import status from "http-status";
import AppError from "../../Error/AppError";
import { auth } from "../../lib/auth";
import { generateToken } from "../../shared/jwt";
import { ISignInPayload, ISignUpPayload } from "./user.validation";

const signUpService = async (payload: ISignUpPayload) => {
    const result = await auth.api.signUpEmail({
        body: payload,
    });

    const accessToken = await generateToken({
        userId: result.user.id,
        email: result.user.email,
        role: result.user.role || "USER",
    });

    return {
        user: result.user,
        token: result.token,
        accessToken,
    };
};

const signInService = async (payload: ISignInPayload) => {
    const result = await auth.api.signInEmail({
        body: payload,
    });

    if (result.user.isActive === false) {
        throw new AppError(status.FORBIDDEN, "Your account has been deactivated");
    }

    const accessToken = await generateToken({
        userId: result.user.id,
        email: result.user.email,
        role: result.user.role || "USER",
    });

    return {
        user: result.user,
        token: result.token,
        accessToken,
    };
};

export const UserServices = {
    signUpService,
    signInService,
};
