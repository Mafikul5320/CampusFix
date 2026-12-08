import express from "express";
import { Role } from "../../../generated/prisma/enums";
import { middleware } from "../../middleware/middleware";
import { uploadSingleImageMiddleware } from "../../middleware/upload.middleware";
import { AiControllers } from "./ai.controller";

const router = express.Router();

router.post(
  "/ticket-assistant",
  middleware(Role.USER, Role.STAFF, Role.ADMIN),
  uploadSingleImageMiddleware,
  AiControllers.ticketAssistant
);

export const AiRoutes = router;
