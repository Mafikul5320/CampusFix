import express from "express";
import { Role } from "../../../generated/prisma/enums";
import { middleware } from "../../middleware/middleware";
import { validateParams, validateRequest } from "../../middleware/validateRequest";
import { VolunteerControllers } from "./volunteer.controller";
import { VolunteerValidation } from "./volunteer.validation";

const router = express.Router();

router.post(
  "/apply",
  middleware(Role.USER, Role.STAFF),
  validateRequest(VolunteerValidation.applyVolunteerSchema),
  VolunteerControllers.applyForStaff
);

router.get(
  "/my-application",
  middleware(Role.USER, Role.STAFF, Role.ADMIN),
  VolunteerControllers.getMyApplication
);

router.get(
  "/applications",
  middleware(Role.ADMIN),
  VolunteerControllers.getApplications
);

router.patch(
  "/applications/:id/review",
  middleware(Role.ADMIN),
  validateParams(VolunteerValidation.applicationIdParamSchema),
  validateRequest(VolunteerValidation.reviewApplicationSchema),
  VolunteerControllers.reviewApplication
);

export const VolunteerRoutes = router;
