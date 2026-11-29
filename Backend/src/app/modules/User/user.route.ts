import express from "express";
import { Role } from "../../../generated/prisma/enums";
import { middleware } from "../../middleware/middleware";
import { validateRequest } from "../../middleware/validateRequest";
import { UserControllers } from "./user.controller";
import { UserValidation } from "./user.validation";

const router = express.Router();

router.post(
    "/signup",
    validateRequest(UserValidation.signUpSchema),
    UserControllers.SignUp,
);

router.post(
    "/signin",
    validateRequest(UserValidation.signInSchema),
    UserControllers.SignIn,
);

router.post("/signout", UserControllers.SignOut);

router.get("/me", UserControllers.GetMe);

router.patch(
    "/me",
    middleware(Role.USER, Role.STAFF, Role.ADMIN),
    validateRequest(UserValidation.updateProfileSchema),
    UserControllers.UpdateMe,
);

export const UserRoutes = router;
