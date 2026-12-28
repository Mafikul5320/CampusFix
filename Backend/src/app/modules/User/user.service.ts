import { Request } from "express";
import { fromNodeHeaders } from "better-auth/node";
import status from "http-status";
import AppError from "../../Error/AppError";
import { auth } from "../../lib/auth";
import { prisma } from "../../lib/prisma";
import { resolveAuthenticatedUser } from "../../middleware/middleware";
import { generateToken } from "../../shared/jwt";
import { safeUserSelect } from "../../shared/prismaSelects";
import { ISignInPayload, ISignUpPayload, IUpdateProfilePayload } from "./user.validation";

const cleanOptionalField = (val?: string): string | undefined => {
    const trimmed = val?.trim();
    return trimmed ? trimmed : undefined;
};

const signUpService = async (payload: ISignUpPayload, req: Request) => {
    const normalizedEmail = payload.email.trim().toLowerCase();
    const normalizedUniversityId = cleanOptionalField(payload.universityId);

    const existingByEmail = await prisma.user.findUnique({
        where: { email: normalizedEmail },
        select: { id: true },
    });
    if (existingByEmail) {
        throw new AppError(
            status.CONFLICT,
            "An account with this email already exists. Please sign in or use another email.",
        );
    }

    if (normalizedUniversityId) {
        const existingByUnivId = await prisma.user.findUnique({
            where: { universityId: normalizedUniversityId },
            select: { id: true },
        });
        if (existingByUnivId) {
            throw new AppError(
                status.CONFLICT,
                "This University ID is already registered to another account.",
            );
        }
    }

    const cleanBody: ISignUpPayload = {
        name: payload.name.trim(),
        email: normalizedEmail,
        password: payload.password,
        universityId: normalizedUniversityId,
        phone: cleanOptionalField(payload.phone),
        department: cleanOptionalField(payload.department),
        designation: cleanOptionalField(payload.designation),
        building: cleanOptionalField(payload.building),
        floor: cleanOptionalField(payload.floor),
    };

    const { response, headers } = await auth.api.signUpEmail({
        body: cleanBody,
        headers: fromNodeHeaders(req.headers),
        returnHeaders: true,
    });

    const accessToken = await generateToken({
        userId: response.user.id,
        email: response.user.email,
        role: response.user.role || "USER",
    });

    return {
        user: response.user,
        token: response.token,
        accessToken,
        headers,
    };
};

const signInService = async (payload: ISignInPayload, req: Request) => {
    const { response, headers } = await auth.api.signInEmail({
        body: payload,
        headers: fromNodeHeaders(req.headers),
        returnHeaders: true,
    });

    if (response.user.isActive === false) {
        if (response.token) {
            await prisma.session.deleteMany({ where: { token: response.token } }).catch(() => undefined);
        }
        throw new AppError(status.FORBIDDEN, "Your account has been deactivated");
    }

    const accessToken = await generateToken({
        userId: response.user.id,
        email: response.user.email,
        role: response.user.role || "USER",
    });

    return {
        user: response.user,
        token: response.token,
        accessToken,
        headers,
    };
};

const signOutService = async (req: Request) => {
    const result = await auth.api
        .signOut({
            headers: fromNodeHeaders(req.headers),
            returnHeaders: true,
        })
        .catch(() => null);

    return {
        headers: result?.headers ?? null,
    };
};

const getMeService = async (req: Request) => {
    const authUser = await resolveAuthenticatedUser(req);
    if (!authUser) {
        throw new AppError(status.UNAUTHORIZED, "Unauthorized");
    }

    const user = await prisma.user.findUnique({
        where: { id: authUser.userId },
        select: {
            ...safeUserSelect,
            isActive: true,
        },
    });

    if (!user || !user.isActive) {
        throw new AppError(status.UNAUTHORIZED, "Unauthorized");
    }

    const { isActive: _isActive, ...safeUser } = user;
    return safeUser;
};

const toNullable = (val?: string): string | null | undefined => {
    if (val === undefined) return undefined;
    const trimmed = val.trim();
    return trimmed ? trimmed : null;
};

const updateMeService = async (userId: string, payload: IUpdateProfilePayload) => {
    if (payload.universityId && payload.universityId.trim()) {
        const existing = await prisma.user.findFirst({
            where: {
                universityId: payload.universityId.trim(),
                NOT: { id: userId },
            },
            select: { id: true },
        });
        if (existing) {
            throw new AppError(
                status.CONFLICT,
                "University ID is already assigned to another account",
            );
        }
    }

    return prisma.user.update({
        where: { id: userId },
        data: {
            ...(payload.name !== undefined && { name: payload.name }),
            ...(payload.universityId !== undefined && {
                universityId: toNullable(payload.universityId),
            }),
            ...(payload.phone !== undefined && { phone: toNullable(payload.phone) }),
            ...(payload.department !== undefined && {
                department: toNullable(payload.department),
            }),
            ...(payload.designation !== undefined && {
                designation: toNullable(payload.designation),
            }),
            ...(payload.building !== undefined && {
                building: toNullable(payload.building),
            }),
            ...(payload.floor !== undefined && {
                floor: toNullable(payload.floor),
            }),
            ...(payload.image !== undefined && { image: payload.image }),
        },
        select: safeUserSelect,
    });
};

export const UserServices = {
    signUpService,
    signInService,
    signOutService,
    getMeService,
    updateMeService,
};
