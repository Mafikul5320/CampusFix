import { Request, Response } from "express";
import status from "http-status";
import { cashAsync } from "../../shared/cashAsync";
import { sendResponse } from "../../shared/sendResponse";
import { CertificateServices } from "./certificate.service";

const getMyProgress = cashAsync(async (req: Request, res: Response) => {
  const result = await CertificateServices.getMyProgress(req.user!.userId);

  sendResponse(res, {
    httpStatusCode: status.OK,
    success: true,
    message: "Certificate progress retrieved successfully",
    data: result,
  });
});

const claimCertificate = cashAsync(async (req: Request, res: Response) => {
  const result = await CertificateServices.claimCertificate(
    req.user!.userId,
    req.body.tier
  );

  sendResponse(res, {
    httpStatusCode: status.CREATED,
    success: true,
    message: "Certificate claimed successfully",
    data: result,
  });
});

const verifyCertificate = cashAsync(async (req: Request, res: Response) => {
  const certificateCode = String(req.params.certificateCode || "");
  const result = await CertificateServices.verifyCertificate(certificateCode);

  sendResponse(res, {
    httpStatusCode: status.OK,
    success: true,
    message: "Certificate verified successfully",
    data: result,
  });
});

export const CertificateControllers = {
  getMyProgress,
  claimCertificate,
  verifyCertificate,
};
