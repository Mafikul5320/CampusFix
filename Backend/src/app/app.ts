import express, { Application, NextFunction, Request, Response } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { toNodeHandler } from "better-auth/node";
import { isAllowedOrigin, normalizeOrigin } from "../config/env";
import { auth } from "./lib/auth";
import { indexRouters } from "./modules/Router/index.route";

const app: Application = express();

app.set("trust proxy", 1);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || isAllowedOrigin(origin)) {
        callback(null, true);
        return;
      }
      const normalized = normalizeOrigin(origin);
      console.warn(
        `CORS blocked origin: ${normalized}. Add it to FRONTEND_URL environment variable.`,
      );
      callback(new Error("CORS policy: This origin is not allowed"));
    },
    credentials: true,
  }),
);

app.all("/api/v1/auth/*splat", toNodeHandler(auth));

app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.send("C A M P U S  --  F I X  running...");
});

app.use("/api/v1", indexRouters);

app.use(
  (
    err: Error & { statusCode?: number },
    _req: Request,
    res: Response,
    _next: NextFunction,
  ) => {
    const statusCode =
      typeof err?.statusCode === "number" ? err.statusCode : 500;
    res.status(statusCode).json({
      success: false,
      status: "error",
      message: err?.message || "Internal server error",
    });
  },
);

export default app;