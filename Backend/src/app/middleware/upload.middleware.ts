import { NextFunction, Request, Response } from "express";
import status from "http-status";
import multer from "multer";
import AppError from "../Error/AppError";
import { cashAsync } from "../shared/cashAsync";

const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_FILES = 5;

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_SIZE,
    files: MAX_FILES,
  },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(
        new AppError(
          status.BAD_REQUEST,
          "Only JPEG, PNG, and WebP images are allowed"
        )
      );
    }
  },
});

type MulterInvoker = (
  req: Request,
  res: Response,
  callback: (err?: unknown) => void
) => void;

const createMulterMiddleware = (handler: MulterInvoker) =>
  cashAsync(async (req: Request, res: Response, next: NextFunction) => {
    await new Promise<void>((resolve, reject) => {
      handler(req, res, (err) => {
        if (!err) {
          resolve();
          return;
        }
        if (err instanceof multer.MulterError) {
          const message = err.field
            ? `${err.message} ("${err.field}")`
            : err.message;
          reject(new AppError(status.BAD_REQUEST, message));
          return;
        }
        reject(err);
      });
    });

    next();
  });

export const uploadImagesMiddleware = createMulterMiddleware(
  upload.array("images", MAX_FILES)
);

export const uploadSingleImageMiddleware = createMulterMiddleware(
  upload.single("image")
);
