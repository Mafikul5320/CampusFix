import express, { Application } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { toNodeHandler } from "better-auth/node";
import { EnvVars } from "../config/env";
import { auth } from "./lib/auth";
import { indexRouters } from "./modules/Router/index.route";

const app: Application = express();

app.set("trust proxy", 1);

const allowedOrigins = Array.from(
  new Set(
    [EnvVars.FRONTEND_URL, EnvVars.BETTER_AUTH_URL, "http://localhost:3000"].filter(
      Boolean,
    ) as string[],
  ),
);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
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

// app.use(NotFound);
// app.use(GlobalErrorHandler);

export default app;