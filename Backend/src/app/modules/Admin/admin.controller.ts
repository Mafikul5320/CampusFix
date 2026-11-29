import { Request, Response } from "express";
import status from "http-status";
import AppError from "../../Error/AppError";
import { cashAsync } from "../../shared/cashAsync";
import { sendResponse } from "../../shared/sendResponse";
import { AdminServices } from "./admin.service";
import { AdminValidation } from "./admin.validation";

const getUsers = cashAsync(async (req: Request, res: Response) => {
  const parsedQuery = AdminValidation.getUsersQuerySchema.safeParse(req.query);
  if (!parsedQuery.success) {
    const message = parsedQuery.error.issues
      .map((issue) => `${issue.path.join(".") || "query"}: ${issue.message}`)
      .join(", ");
    throw new AppError(status.BAD_REQUEST, message);
  }

  const { users, meta } = await AdminServices.getUsers(parsedQuery.data);

  sendResponse(res, {
    httpStatusCode: status.OK,
    success: true,
    message: "Users retrieved successfully",
    data: users,
    meta,
  });
});

const updateUserRole = cashAsync(async (req: Request, res: Response) => {
  const targetUserId = String(req.params.id);
  const result = await AdminServices.updateUserRole(
    targetUserId,
    req.body,
    req.user!.userId
  );

  sendResponse(res, {
    httpStatusCode: status.OK,
    success: true,
    message: "User updated successfully",
    data: result,
  });
});

const getAnalytics = cashAsync(async (_req: Request, res: Response) => {
  const result = await AdminServices.getAnalytics();

  sendResponse(res, {
    httpStatusCode: status.OK,
    success: true,
    message: "Analytics retrieved successfully",
    data: result,
  });
});

export const AdminControllers = {
  getUsers,
  updateUserRole,
  getAnalytics,
};
