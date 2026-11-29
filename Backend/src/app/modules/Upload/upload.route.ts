import express from "express";
import { Role } from "../../../generated/prisma/enums";
import { middleware } from "../../middleware/middleware";
import { uploadImagesMiddleware } from "../../middleware/upload.middleware";
import { UploadControllers } from "./upload.controller";

const router = express.Router();

router.post(
  "/",
  middleware(Role.USER, Role.STAFF, Role.ADMIN),
  uploadImagesMiddleware,
  UploadControllers.uploadImages
);

export const UploadRoutes = router;
