import status from "http-status";
import { Prisma } from "../../../generated/prisma/client";
import { ApplicationStatus, Role } from "../../../generated/prisma/enums";
import AppError from "../../Error/AppError";
import { prisma } from "../../lib/prisma";
import { safeUserSelect } from "../../shared/prismaSelects";
import {
  IApplyVolunteerPayload,
  IGetApplicationsQuery,
  IReviewApplicationPayload,
} from "./volunteer.validation";

const applyForStaff = async (userId: string, payload: IApplyVolunteerPayload) => {
  const applicant = await prisma.user.findUnique({
    where: { id: userId },
    select: { role: true },
  });

  if (applicant && applicant.role !== Role.USER) {
    throw new AppError(
      status.BAD_REQUEST,
      "You already have Campus Support Staff access"
    );
  }

  const existingPending = await prisma.staffApplication.findFirst({
    where: {
      userId,
      status: ApplicationStatus.PENDING,
    },
  });

  if (existingPending) {
    throw new AppError(
      status.BAD_REQUEST,
      "You already have a pending volunteer application"
    );
  }

  return prisma.staffApplication.create({
    data: {
      userId,
      department: payload.department,
      skills: payload.skills,
      motivation: payload.motivation,
      idCardUrl: payload.idCardUrl,
      status: ApplicationStatus.PENDING,
    },
    include: {
      user: { select: safeUserSelect },
    },
  });
};

const getMyApplication = async (userId: string) => {
  return prisma.staffApplication.findFirst({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: safeUserSelect },
      reviewedBy: { select: safeUserSelect },
    },
  });
};

const getApplications = async (query: IGetApplicationsQuery) => {
  const where: Prisma.StaffApplicationWhereInput = {};

  if (query.status) {
    where.status = query.status;
  }

  const { page, limit } = query;
  const skip = (page - 1) * limit;

  const [applications, total] = await Promise.all([
    prisma.staffApplication.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: safeUserSelect },
        reviewedBy: { select: safeUserSelect },
      },
    }),
    prisma.staffApplication.count({ where }),
  ]);

  return {
    applications,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const reviewApplication = async (
  applicationId: string,
  payload: IReviewApplicationPayload,
  adminId: string
) => {
  const application = await prisma.staffApplication.findUnique({
    where: { id: applicationId },
  });

  if (!application) {
    throw new AppError(status.NOT_FOUND, "Volunteer application not found");
  }

  if (application.status !== ApplicationStatus.PENDING) {
    throw new AppError(
      status.BAD_REQUEST,
      `Application has already been ${application.status.toLowerCase()}`
    );
  }

  const nextStatus =
    payload.action === "APPROVE"
      ? ApplicationStatus.APPROVED
      : ApplicationStatus.REJECTED;

  return prisma.$transaction(async (tx) => {
    if (payload.action === "APPROVE") {
      await tx.user.update({
        where: { id: application.userId },
        data: {
          role: Role.STAFF,
          designation: "Campus Support Volunteer",
          ...(application.department.trim() && {
            department: application.department.trim(),
          }),
        },
      });
    }

    return tx.staffApplication.update({
      where: { id: applicationId },
      data: {
        status: nextStatus,
        adminNote: payload.adminNote,
        reviewedById: adminId,
      },
      include: {
        user: { select: safeUserSelect },
        reviewedBy: { select: safeUserSelect },
      },
    });
  });
};

export const VolunteerServices = {
  applyForStaff,
  getMyApplication,
  getApplications,
  reviewApplication,
};
