import express from "express";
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

export const UserRoutes = router;
