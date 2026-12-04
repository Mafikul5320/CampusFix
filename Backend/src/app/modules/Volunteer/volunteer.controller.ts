import { Request, Response } from "express";
import status from "http-status";
import AppError from "../../Error/AppError";
import { cashAsync } from "../../shared/cashAsync";
import { sendResponse } from "../../shared/sendResponse";
import { VolunteerServices } from "./volunteer.service";
import { VolunteerValidation } from "./volunteer.validation";

const applyForStaff = cashAsync(async (req: Request, res: Response) => {
  const result = await VolunteerServices.applyForStaff(
    req.user!.userId,
    req.body
  );

  sendResponse(res, {
    httpStatusCode: status.CREATED,
    success: true,
    message: "Volunteer application submitted successfully",
    data: result,
  });
});

const getMyApplication = cashAsync(async (req: Request, res: Response) => {
  const result = await VolunteerServices.getMyApplication(req.user!.userId);

  sendResponse(res, {
    httpStatusCode: status.OK,
    success: true,
    message: "Application status retrieved successfully",
    data: result,
  });
});

const getApplications = cashAsync(async (req: Request, res: Response) => {
  const parsedQuery = VolunteerValidation.getApplicationsQuerySchema.safeParse(
    req.query
  );

  if (!parsedQuery.success) {
    const message = parsedQuery.error.issues
      .map((issue) => `${issue.path.join(".") || "query"}: ${issue.message}`)
      .join(", ");
    throw new AppError(status.BAD_REQUEST, message);
  }

  const { applications, meta } = await VolunteerServices.getApplications(
    parsedQuery.data
  );

  sendResponse(res, {
    httpStatusCode: status.OK,
    success: true,
    message: "Volunteer applications retrieved successfully",
    data: applications,
    meta,
  });
});

const reviewApplication = cashAsync(async (req: Request, res: Response) => {
  const applicationId = String(req.params.id);
  const result = await VolunteerServices.reviewApplication(
    applicationId,
    req.body,
    req.user!.userId
  );

  sendResponse(res, {
    httpStatusCode: status.OK,
    success: true,
    message: "Volunteer application reviewed successfully",
    data: result,
  });
});

export const VolunteerControllers = {
  applyForStaff,
  getMyApplication,
  getApplications,
  reviewApplication,
};
