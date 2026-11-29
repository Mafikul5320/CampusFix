import { Request, Response } from "express";
import status from "http-status";
import { cashAsync } from "../../shared/cashAsync";
import { sendResponse } from "../../shared/sendResponse";
import { CommentServices } from "./comment.service";

const createComment = cashAsync(async (req: Request, res: Response) => {
  const ticketId = String(req.params.ticketId);
  const result = await CommentServices.createComment(
    ticketId,
    req.body,
    req.user!
  );

  sendResponse(res, {
    httpStatusCode: status.CREATED,
    success: true,
    message: "Comment added successfully",
    data: result,
  });
});

const getComments = cashAsync(async (req: Request, res: Response) => {
  const ticketId = String(req.params.ticketId);
  const result = await CommentServices.getComments(ticketId, req.user!);

  sendResponse(res, {
    httpStatusCode: status.OK,
    success: true,
    message: "Comments retrieved successfully",
    data: result,
  });
});

export const CommentControllers = {
  createComment,
  getComments,
};
