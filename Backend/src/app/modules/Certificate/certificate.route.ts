import express from "express";
import { Role } from "../../../generated/prisma/enums";
import { middleware } from "../../middleware/middleware";
import { validateParams, validateRequest } from "../../middleware/validateRequest";
import { CertificateControllers } from "./certificate.controller";
import { CertificateValidation } from "./certificate.validation";

const router = express.Router();

router.get(
  "/my-progress",
  middleware(Role.STAFF, Role.ADMIN),
  CertificateControllers.getMyProgress
);

router.post(
  "/claim",
  middleware(Role.STAFF, Role.ADMIN),
  validateRequest(CertificateValidation.claimCertificateSchema),
  CertificateControllers.claimCertificate
);

router.get(
  "/verify/:certificateCode",
  validateParams(CertificateValidation.verifyCodeParamSchema),
  CertificateControllers.verifyCertificate
);

export const CertificateRoutes = router;
