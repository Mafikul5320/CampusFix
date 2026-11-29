import { Request, Response } from "express";
import status from "http-status";
import AppError from "../../Error/AppError";
import { cashAsync } from "../../shared/cashAsync";
import { sendResponse } from "../../shared/sendResponse";
import { UploadServices } from "./upload.service";

const uploadImages = cashAsync(async (req: Request, res: Response) => {
  const files = req.files as Express.Multer.File[] | undefined;

  if (!files || files.length === 0) {
    throw new AppError(status.BAD_REQUEST, "Please upload at least one image");
  }

  const result = await UploadServices.uploadImages(files);

  sendResponse(res, {
    httpStatusCode: status.OK,
    success: true,
    message: "Images uploaded successfully",
    data: result,
  });
});

export const UploadControllers = {
  uploadImages,
};
