import express from "express";
import { Role } from "../../../generated/prisma/enums";
import { middleware } from "../../middleware/middleware";
import { validateParams, validateRequest } from "../../middleware/validateRequest";
import { CommentControllers } from "./comment.controller";
import { CommentValidation } from "./comment.validation";

const router = express.Router({ mergeParams: true });

router.post(
  "/",
  middleware(Role.USER, Role.STAFF, Role.ADMIN),
  validateParams(CommentValidation.ticketIdParamSchema),
  validateRequest(CommentValidation.createCommentSchema),
  CommentControllers.createComment
);

router.get(
  "/",
  middleware(Role.USER, Role.STAFF, Role.ADMIN),
  validateParams(CommentValidation.ticketIdParamSchema),
  CommentControllers.getComments
);

export const CommentRoutes = router;
