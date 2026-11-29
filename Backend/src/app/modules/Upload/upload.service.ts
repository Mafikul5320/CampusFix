import status from "http-status";
import cloudinary from "../../../config/cloudinary";
import { EnvVars } from "../../../config/env";
import AppError from "../../Error/AppError";

const uploadBufferToCloudinary = (buffer: Buffer): Promise<string> => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "campusfix",
        resource_type: "image",
      },
      (error, result) => {
        if (error || !result?.secure_url) {
          reject(
            new AppError(
              status.INTERNAL_SERVER_ERROR,
              error?.message || "Failed to upload image to Cloudinary"
            )
          );
          return;
        }
        resolve(result.secure_url);
      }
    );

    uploadStream.end(buffer);
  });
};

const uploadImages = async (files: Express.Multer.File[]) => {
  if (
    !EnvVars.CLOUDINARY_CLOUD_NAME ||
    !EnvVars.CLOUDINARY_API_KEY ||
    !EnvVars.CLOUDINARY_API_SECRET
  ) {
    throw new AppError(
      status.INTERNAL_SERVER_ERROR,
      "Cloudinary credentials are not configured"
    );
  }

  const urls = await Promise.all(
    files.map((file) => uploadBufferToCloudinary(file.buffer))
  );

  return { urls };
};

export const UploadServices = {
  uploadImages,
};
