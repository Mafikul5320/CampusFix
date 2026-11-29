import express from "express";
import { Role } from "../../../generated/prisma/enums";
import { middleware } from "../../middleware/middleware";
import { validateParams, validateRequest } from "../../middleware/validateRequest";
import { AdminControllers } from "./admin.controller";
import { AdminValidation } from "./admin.validation";

const router = express.Router();

router.use(middleware(Role.ADMIN));

router.get("/users", AdminControllers.getUsers);

router.patch(
  "/users/:id/role",
  validateParams(AdminValidation.userIdParamSchema),
  validateRequest(AdminValidation.updateUserRoleSchema),
  AdminControllers.updateUserRole
);

router.get("/analytics", AdminControllers.getAnalytics);

export const AdminRoutes = router;
