// src/app/app.ts
import express10 from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { toNodeHandler } from "better-auth/node";

// src/config/env.ts
import dotenv from "dotenv";
import status from "http-status";

// src/app/Error/AppError.ts
var AppError = class extends Error {
  statusCode;
  constructor(statusCode, message, stack = "") {
    super(message);
    this.statusCode = statusCode;
    if (stack) {
      this.stack = stack;
    } else {
      Error.captureStackTrace(this, this.constructor);
    }
  }
};
var AppError_default = AppError;

// src/config/env.ts
dotenv.config();
var LoadEnv = () => {
  const requireEnv = [
    "DATABASE_URL",
    "BETTER_AUTH_SECRET",
    "BETTER_AUTH_URL",
    "CLOUDINARY_CLOUD_NAME",
    "CLOUDINARY_API_KEY",
    "CLOUDINARY_API_SECRET"
  ];
  requireEnv.forEach((variable) => {
    if (!process.env[variable]) {
      throw new AppError_default(status.BAD_REQUEST, `Environment variable ${variable} is required`);
    }
  });
  if (process.env.NODE_ENV === "production" && !process.env.FRONTEND_URL) {
    console.warn("Warning: FRONTEND_URL is not set in production; cross-origin frontend requests may be blocked by CORS.");
  }
  return {
    DATABASE_URL: process.env.DATABASE_URL,
    PORT: process.env.PORT || "5000",
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
    BETTER_AUTH_URL: process.env.BETTER_AUTH_URL,
    FRONTEND_URL: process.env.FRONTEND_URL,
    BACKEND_URL: process.env.BACKEND_URL,
    CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME,
    CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY,
    CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY
  };
};
var isCrossSiteProduction = process.env.NODE_ENV === "production" || Boolean(process.env.VERCEL);
var normalizeOrigin = (value) => {
  const trimmed = value?.trim().replace(/\/+$/, "");
  return trimmed || void 0;
};
var parseOriginsList = (raw2) => (raw2 || "").split(",").map((origin) => normalizeOrigin(origin)).filter(Boolean);
var EnvVars = LoadEnv();
var LOCALHOST_ORIGIN_REGEX = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i;
var CAMPUSFIX_VERCEL_ORIGIN_REGEX = /^https:\/\/[a-z0-9-]*campus-?fix[a-z0-9-]*\.vercel\.app$/i;
var TEAM_VERCEL_ORIGIN_REGEX = /^https:\/\/[a-z0-9-]+-mafikul5320s-projects\.vercel\.app$/i;
var getAllowedOrigins = () => {
  const vercelOrigin2 = process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : void 0;
  const vercelProdOrigin = process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : void 0;
  return Array.from(
    new Set(
      [
        ...parseOriginsList(EnvVars.FRONTEND_URL),
        normalizeOrigin(EnvVars.BETTER_AUTH_URL),
        normalizeOrigin(EnvVars.BACKEND_URL),
        normalizeOrigin(vercelOrigin2),
        normalizeOrigin(vercelProdOrigin),
        "http://localhost:3000"
      ].filter(Boolean)
    )
  );
};
var isAllowedOrigin = (origin) => {
  const normalized = normalizeOrigin(origin);
  if (!normalized) return false;
  if (getAllowedOrigins().includes(normalized)) {
    return true;
  }
  return LOCALHOST_ORIGIN_REGEX.test(normalized) || CAMPUSFIX_VERCEL_ORIGIN_REGEX.test(normalized) || TEAM_VERCEL_ORIGIN_REGEX.test(normalized);
};

// src/app/lib/auth.ts
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";

// src/app/lib/prisma.ts
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";

// src/generated/prisma/client.ts
import * as path from "path";
import { fileURLToPath } from "url";

// src/generated/prisma/internal/class.ts
import * as runtime from "@prisma/client/runtime/client";
var config = {
  "previewFeatures": [],
  "clientVersion": "7.10.1",
  "engineVersion": "d1b3f377ca835d73fd50954a5e22128b9ebdd6b8",
  "activeProvider": "postgresql",
  "inlineSchema": 'generator client {\n  provider = "prisma-client"\n  output   = "../src/generated/prisma"\n}\n\ndatasource db {\n  provider = "postgresql"\n}\n\nenum Role {\n  USER\n  STAFF\n  ADMIN\n}\n\nenum TicketCategory {\n  ELECTRICAL\n  IT_SUPPORT\n  PLUMBING\n  CLEANING\n  FURNITURE\n  MULTIMEDIA\n  HVAC\n  OTHER\n}\n\nenum Priority {\n  LOW\n  MEDIUM\n  HIGH\n  CRITICAL\n}\n\nenum TicketStatus {\n  OPEN\n  ASSIGNED\n  IN_PROGRESS\n  RESOLVED\n  CLOSED\n  REOPENED\n}\n\nenum ApplicationStatus {\n  PENDING\n  APPROVED\n  REJECTED\n}\n\nenum CertificateTier {\n  BRONZE // 10+ hours\n  SILVER // 25+ hours\n  GOLD // 50+ hours\n}\n\nmodel User {\n  id            String   @id\n  name          String\n  email         String\n  emailVerified Boolean  @default(false)\n  image         String?\n  createdAt     DateTime @default(now())\n  updatedAt     DateTime @updatedAt\n  universityId  String?  @unique\n  phone         String?\n  department    String?\n  designation   String?\n  building      String?\n  floor         String?\n  role          Role     @default(USER)\n  isActive      Boolean  @default(true)\n\n  sessions             Session[]\n  accounts             Account[]\n  reportedTickets      Ticket[]           @relation("ReportedTickets")\n  assignedTickets      Ticket[]           @relation("AssignedTickets")\n  comments             Comment[]\n  statusChanges        TicketHistory[]\n  staffApplications    StaffApplication[] @relation("Applicant")\n  reviewedApplications StaffApplication[] @relation("Reviewer")\n  certificates         Certificate[]\n\n  @@unique([email])\n  @@index([role, department])\n  @@map("user")\n}\n\nmodel Session {\n  id        String   @id\n  expiresAt DateTime\n  token     String\n  createdAt DateTime @default(now())\n  updatedAt DateTime @updatedAt\n  ipAddress String?\n  userAgent String?\n  userId    String\n  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)\n\n  @@unique([token])\n  @@index([userId])\n  @@map("session")\n}\n\nmodel Account {\n  id                    String    @id\n  accountId             String\n  providerId            String\n  userId                String\n  user                  User      @relation(fields: [userId], references: [id], onDelete: Cascade)\n  accessToken           String?\n  refreshToken          String?\n  idToken               String?\n  accessTokenExpiresAt  DateTime?\n  refreshTokenExpiresAt DateTime?\n  scope                 String?\n  password              String?\n  createdAt             DateTime  @default(now())\n  updatedAt             DateTime  @updatedAt\n\n  @@index([userId])\n  @@map("account")\n}\n\nmodel Verification {\n  id         String   @id\n  identifier String\n  value      String\n  expiresAt  DateTime\n  createdAt  DateTime @default(now())\n  updatedAt  DateTime @updatedAt\n\n  @@index([identifier])\n  @@map("verification")\n}\n\nmodel Ticket {\n  id          String         @id @default(uuid())\n  ticketCode  String         @unique\n  title       String\n  description String         @db.Text\n  category    TicketCategory\n  priority    Priority       @default(MEDIUM)\n  status      TicketStatus   @default(OPEN)\n  creditHours Float          @default(1.0)\n\n  building   String\n  floor      String\n  roomNumber String\n\n  attachmentUrls      String[] @default([])\n  resolutionNote      String?  @db.Text\n  resolutionProofUrls String[] @default([])\n  rejectionReason     String?  @db.Text\n  rating              Int?\n  feedback            String?  @db.Text\n\n  reporterId      String\n  assignedStaffId String?\n\n  assignedAt DateTime?\n  resolvedAt DateTime?\n  closedAt   DateTime?\n  createdAt  DateTime  @default(now())\n  updatedAt  DateTime  @updatedAt\n\n  reporter      User            @relation("ReportedTickets", fields: [reporterId], references: [id], onDelete: Restrict)\n  assignedStaff User?           @relation("AssignedTickets", fields: [assignedStaffId], references: [id], onDelete: SetNull)\n  comments      Comment[]\n  history       TicketHistory[]\n\n  @@index([status, priority])\n  @@index([category])\n  @@index([reporterId])\n  @@index([assignedStaffId])\n  @@index([createdAt(sort: Desc)])\n  @@map("ticket")\n}\n\nmodel Comment {\n  id            String  @id @default(uuid())\n  ticketId      String\n  authorId      String\n  message       String  @db.Text\n  attachmentUrl String?\n\n  createdAt DateTime @default(now())\n  updatedAt DateTime @updatedAt\n\n  ticket Ticket @relation(fields: [ticketId], references: [id], onDelete: Cascade)\n  author User   @relation(fields: [authorId], references: [id], onDelete: Cascade)\n\n  @@index([ticketId, createdAt])\n  @@map("comment")\n}\n\nmodel TicketHistory {\n  id          String        @id @default(uuid())\n  ticketId    String\n  changedById String\n  oldStatus   TicketStatus?\n  newStatus   TicketStatus\n  note        String?       @db.Text\n\n  createdAt DateTime @default(now())\n\n  ticket    Ticket @relation(fields: [ticketId], references: [id], onDelete: Cascade)\n  changedBy User   @relation(fields: [changedById], references: [id], onDelete: Cascade)\n\n  @@index([ticketId, createdAt])\n  @@map("ticket_history")\n}\n\nmodel StaffApplication {\n  id           String            @id @default(uuid())\n  userId       String\n  department   String\n  skills       String\n  motivation   String            @db.Text\n  idCardUrl    String?\n  status       ApplicationStatus @default(PENDING)\n  adminNote    String?\n  reviewedById String?\n  createdAt    DateTime          @default(now())\n  updatedAt    DateTime          @updatedAt\n\n  user       User  @relation("Applicant", fields: [userId], references: [id], onDelete: Cascade)\n  reviewedBy User? @relation("Reviewer", fields: [reviewedById], references: [id], onDelete: SetNull)\n\n  @@index([status])\n  @@index([userId])\n  @@map("staff_application")\n}\n\nmodel Certificate {\n  id              String          @id @default(uuid())\n  certificateCode String          @unique\n  userId          String\n  tier            CertificateTier\n  totalHours      Float\n  ticketsResolved Int\n  issuedAt        DateTime        @default(now())\n\n  user User @relation(fields: [userId], references: [id], onDelete: Cascade)\n\n  @@unique([userId, tier])\n  @@index([userId])\n  @@map("certificate")\n}\n',
  "runtimeDataModel": {
    "models": {},
    "enums": {},
    "types": {}
  },
  "parameterizationSchema": {
    "strings": [],
    "graph": ""
  }
};
config.runtimeDataModel = JSON.parse('{"models":{"User":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"name","kind":"scalar","type":"String"},{"name":"email","kind":"scalar","type":"String"},{"name":"emailVerified","kind":"scalar","type":"Boolean"},{"name":"image","kind":"scalar","type":"String"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"universityId","kind":"scalar","type":"String"},{"name":"phone","kind":"scalar","type":"String"},{"name":"department","kind":"scalar","type":"String"},{"name":"designation","kind":"scalar","type":"String"},{"name":"building","kind":"scalar","type":"String"},{"name":"floor","kind":"scalar","type":"String"},{"name":"role","kind":"enum","type":"Role"},{"name":"isActive","kind":"scalar","type":"Boolean"},{"name":"sessions","kind":"object","type":"Session","relationName":"SessionToUser"},{"name":"accounts","kind":"object","type":"Account","relationName":"AccountToUser"},{"name":"reportedTickets","kind":"object","type":"Ticket","relationName":"ReportedTickets"},{"name":"assignedTickets","kind":"object","type":"Ticket","relationName":"AssignedTickets"},{"name":"comments","kind":"object","type":"Comment","relationName":"CommentToUser"},{"name":"statusChanges","kind":"object","type":"TicketHistory","relationName":"TicketHistoryToUser"},{"name":"staffApplications","kind":"object","type":"StaffApplication","relationName":"Applicant"},{"name":"reviewedApplications","kind":"object","type":"StaffApplication","relationName":"Reviewer"},{"name":"certificates","kind":"object","type":"Certificate","relationName":"CertificateToUser"}],"dbName":"user","schema":null},"Session":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"expiresAt","kind":"scalar","type":"DateTime"},{"name":"token","kind":"scalar","type":"String"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"ipAddress","kind":"scalar","type":"String"},{"name":"userAgent","kind":"scalar","type":"String"},{"name":"userId","kind":"scalar","type":"String"},{"name":"user","kind":"object","type":"User","relationName":"SessionToUser"}],"dbName":"session","schema":null},"Account":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"accountId","kind":"scalar","type":"String"},{"name":"providerId","kind":"scalar","type":"String"},{"name":"userId","kind":"scalar","type":"String"},{"name":"user","kind":"object","type":"User","relationName":"AccountToUser"},{"name":"accessToken","kind":"scalar","type":"String"},{"name":"refreshToken","kind":"scalar","type":"String"},{"name":"idToken","kind":"scalar","type":"String"},{"name":"accessTokenExpiresAt","kind":"scalar","type":"DateTime"},{"name":"refreshTokenExpiresAt","kind":"scalar","type":"DateTime"},{"name":"scope","kind":"scalar","type":"String"},{"name":"password","kind":"scalar","type":"String"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"}],"dbName":"account","schema":null},"Verification":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"identifier","kind":"scalar","type":"String"},{"name":"value","kind":"scalar","type":"String"},{"name":"expiresAt","kind":"scalar","type":"DateTime"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"}],"dbName":"verification","schema":null},"Ticket":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"ticketCode","kind":"scalar","type":"String"},{"name":"title","kind":"scalar","type":"String"},{"name":"description","kind":"scalar","type":"String"},{"name":"category","kind":"enum","type":"TicketCategory"},{"name":"priority","kind":"enum","type":"Priority"},{"name":"status","kind":"enum","type":"TicketStatus"},{"name":"creditHours","kind":"scalar","type":"Float"},{"name":"building","kind":"scalar","type":"String"},{"name":"floor","kind":"scalar","type":"String"},{"name":"roomNumber","kind":"scalar","type":"String"},{"name":"attachmentUrls","kind":"scalar","type":"String"},{"name":"resolutionNote","kind":"scalar","type":"String"},{"name":"resolutionProofUrls","kind":"scalar","type":"String"},{"name":"rejectionReason","kind":"scalar","type":"String"},{"name":"rating","kind":"scalar","type":"Int"},{"name":"feedback","kind":"scalar","type":"String"},{"name":"reporterId","kind":"scalar","type":"String"},{"name":"assignedStaffId","kind":"scalar","type":"String"},{"name":"assignedAt","kind":"scalar","type":"DateTime"},{"name":"resolvedAt","kind":"scalar","type":"DateTime"},{"name":"closedAt","kind":"scalar","type":"DateTime"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"reporter","kind":"object","type":"User","relationName":"ReportedTickets"},{"name":"assignedStaff","kind":"object","type":"User","relationName":"AssignedTickets"},{"name":"comments","kind":"object","type":"Comment","relationName":"CommentToTicket"},{"name":"history","kind":"object","type":"TicketHistory","relationName":"TicketToTicketHistory"}],"dbName":"ticket","schema":null},"Comment":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"ticketId","kind":"scalar","type":"String"},{"name":"authorId","kind":"scalar","type":"String"},{"name":"message","kind":"scalar","type":"String"},{"name":"attachmentUrl","kind":"scalar","type":"String"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"ticket","kind":"object","type":"Ticket","relationName":"CommentToTicket"},{"name":"author","kind":"object","type":"User","relationName":"CommentToUser"}],"dbName":"comment","schema":null},"TicketHistory":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"ticketId","kind":"scalar","type":"String"},{"name":"changedById","kind":"scalar","type":"String"},{"name":"oldStatus","kind":"enum","type":"TicketStatus"},{"name":"newStatus","kind":"enum","type":"TicketStatus"},{"name":"note","kind":"scalar","type":"String"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"ticket","kind":"object","type":"Ticket","relationName":"TicketToTicketHistory"},{"name":"changedBy","kind":"object","type":"User","relationName":"TicketHistoryToUser"}],"dbName":"ticket_history","schema":null},"StaffApplication":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"userId","kind":"scalar","type":"String"},{"name":"department","kind":"scalar","type":"String"},{"name":"skills","kind":"scalar","type":"String"},{"name":"motivation","kind":"scalar","type":"String"},{"name":"idCardUrl","kind":"scalar","type":"String"},{"name":"status","kind":"enum","type":"ApplicationStatus"},{"name":"adminNote","kind":"scalar","type":"String"},{"name":"reviewedById","kind":"scalar","type":"String"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"user","kind":"object","type":"User","relationName":"Applicant"},{"name":"reviewedBy","kind":"object","type":"User","relationName":"Reviewer"}],"dbName":"staff_application","schema":null},"Certificate":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"certificateCode","kind":"scalar","type":"String"},{"name":"userId","kind":"scalar","type":"String"},{"name":"tier","kind":"enum","type":"CertificateTier"},{"name":"totalHours","kind":"scalar","type":"Float"},{"name":"ticketsResolved","kind":"scalar","type":"Int"},{"name":"issuedAt","kind":"scalar","type":"DateTime"},{"name":"user","kind":"object","type":"User","relationName":"CertificateToUser"}],"dbName":"certificate","schema":null}},"enums":{},"types":{}}');
config.parameterizationSchema = {
  strings: JSON.parse('["where","orderBy","cursor","user","sessions","accounts","reporter","assignedStaff","ticket","author","comments","changedBy","history","_count","reportedTickets","assignedTickets","statusChanges","reviewedBy","staffApplications","reviewedApplications","certificates","User.findUnique","User.findUniqueOrThrow","User.findFirst","User.findFirstOrThrow","User.findMany","data","User.createOne","User.createMany","User.createManyAndReturn","User.updateOne","User.updateMany","User.updateManyAndReturn","create","update","User.upsertOne","User.deleteOne","User.deleteMany","having","_min","_max","User.groupBy","User.aggregate","Session.findUnique","Session.findUniqueOrThrow","Session.findFirst","Session.findFirstOrThrow","Session.findMany","Session.createOne","Session.createMany","Session.createManyAndReturn","Session.updateOne","Session.updateMany","Session.updateManyAndReturn","Session.upsertOne","Session.deleteOne","Session.deleteMany","Session.groupBy","Session.aggregate","Account.findUnique","Account.findUniqueOrThrow","Account.findFirst","Account.findFirstOrThrow","Account.findMany","Account.createOne","Account.createMany","Account.createManyAndReturn","Account.updateOne","Account.updateMany","Account.updateManyAndReturn","Account.upsertOne","Account.deleteOne","Account.deleteMany","Account.groupBy","Account.aggregate","Verification.findUnique","Verification.findUniqueOrThrow","Verification.findFirst","Verification.findFirstOrThrow","Verification.findMany","Verification.createOne","Verification.createMany","Verification.createManyAndReturn","Verification.updateOne","Verification.updateMany","Verification.updateManyAndReturn","Verification.upsertOne","Verification.deleteOne","Verification.deleteMany","Verification.groupBy","Verification.aggregate","Ticket.findUnique","Ticket.findUniqueOrThrow","Ticket.findFirst","Ticket.findFirstOrThrow","Ticket.findMany","Ticket.createOne","Ticket.createMany","Ticket.createManyAndReturn","Ticket.updateOne","Ticket.updateMany","Ticket.updateManyAndReturn","Ticket.upsertOne","Ticket.deleteOne","Ticket.deleteMany","_avg","_sum","Ticket.groupBy","Ticket.aggregate","Comment.findUnique","Comment.findUniqueOrThrow","Comment.findFirst","Comment.findFirstOrThrow","Comment.findMany","Comment.createOne","Comment.createMany","Comment.createManyAndReturn","Comment.updateOne","Comment.updateMany","Comment.updateManyAndReturn","Comment.upsertOne","Comment.deleteOne","Comment.deleteMany","Comment.groupBy","Comment.aggregate","TicketHistory.findUnique","TicketHistory.findUniqueOrThrow","TicketHistory.findFirst","TicketHistory.findFirstOrThrow","TicketHistory.findMany","TicketHistory.createOne","TicketHistory.createMany","TicketHistory.createManyAndReturn","TicketHistory.updateOne","TicketHistory.updateMany","TicketHistory.updateManyAndReturn","TicketHistory.upsertOne","TicketHistory.deleteOne","TicketHistory.deleteMany","TicketHistory.groupBy","TicketHistory.aggregate","StaffApplication.findUnique","StaffApplication.findUniqueOrThrow","StaffApplication.findFirst","StaffApplication.findFirstOrThrow","StaffApplication.findMany","StaffApplication.createOne","StaffApplication.createMany","StaffApplication.createManyAndReturn","StaffApplication.updateOne","StaffApplication.updateMany","StaffApplication.updateManyAndReturn","StaffApplication.upsertOne","StaffApplication.deleteOne","StaffApplication.deleteMany","StaffApplication.groupBy","StaffApplication.aggregate","Certificate.findUnique","Certificate.findUniqueOrThrow","Certificate.findFirst","Certificate.findFirstOrThrow","Certificate.findMany","Certificate.createOne","Certificate.createMany","Certificate.createManyAndReturn","Certificate.updateOne","Certificate.updateMany","Certificate.updateManyAndReturn","Certificate.upsertOne","Certificate.deleteOne","Certificate.deleteMany","Certificate.groupBy","Certificate.aggregate","AND","OR","NOT","id","certificateCode","userId","CertificateTier","tier","totalHours","ticketsResolved","issuedAt","equals","in","notIn","lt","lte","gt","gte","not","contains","startsWith","endsWith","department","skills","motivation","idCardUrl","ApplicationStatus","status","adminNote","reviewedById","createdAt","updatedAt","ticketId","changedById","TicketStatus","oldStatus","newStatus","note","authorId","message","attachmentUrl","ticketCode","title","description","TicketCategory","category","Priority","priority","creditHours","building","floor","roomNumber","attachmentUrls","resolutionNote","resolutionProofUrls","rejectionReason","rating","feedback","reporterId","assignedStaffId","assignedAt","resolvedAt","closedAt","has","hasEvery","hasSome","identifier","value","expiresAt","accountId","providerId","accessToken","refreshToken","idToken","accessTokenExpiresAt","refreshTokenExpiresAt","scope","password","token","ipAddress","userAgent","name","email","emailVerified","image","universityId","phone","designation","Role","role","isActive","userId_tier","every","some","none","is","isNot","connectOrCreate","upsert","createMany","set","disconnect","delete","connect","updateMany","deleteMany","increment","decrement","multiply","divide","push"]'),
  graph: "-gRPkAEbBAAAywIAIAUAAMwCACAKAADOAgAgDgAAzQIAIA8AAM0CACAQAADPAgAgEgAA0AIAIBMAANACACAUAADRAgAgrQEAAMgCADCuAQAADwAQrwEAAMgCADCwAQEAAAABwwEBAMACACHLAUAArwIAIcwBQACvAgAh3gEBAMACACHfAQEAwAIAIf4BAQCuAgAh_wEBAAAAAYACIADJAgAhgQIBAMACACGCAgEAAAABgwIBAMACACGEAgEAwAIAIYYCAADKAoYCIocCIADJAgAhAQAAAAEAIAwDAAC-AgAgrQEAANgCADCuAQAAAwAQrwEAANgCADCwAQEArgIAIbIBAQCuAgAhywFAAK8CACHMAUAArwIAIfEBQACvAgAh-wEBAK4CACH8AQEAwAIAIf0BAQDAAgAhAwMAALcEACD8AQAA5QIAIP0BAADlAgAgDAMAAL4CACCtAQAA2AIAMK4BAAADABCvAQAA2AIAMLABAQAAAAGyAQEArgIAIcsBQACvAgAhzAFAAK8CACHxAUAArwIAIfsBAQAAAAH8AQEAwAIAIf0BAQDAAgAhAwAAAAMAIAEAAAQAMAIAAAUAIBEDAAC-AgAgrQEAANcCADCuAQAABwAQrwEAANcCADCwAQEArgIAIbIBAQCuAgAhywFAAK8CACHMAUAArwIAIfIBAQCuAgAh8wEBAK4CACH0AQEAwAIAIfUBAQDAAgAh9gEBAMACACH3AUAA1gIAIfgBQADWAgAh-QEBAMACACH6AQEAwAIAIQgDAAC3BAAg9AEAAOUCACD1AQAA5QIAIPYBAADlAgAg9wEAAOUCACD4AQAA5QIAIPkBAADlAgAg-gEAAOUCACARAwAAvgIAIK0BAADXAgAwrgEAAAcAEK8BAADXAgAwsAEBAAAAAbIBAQCuAgAhywFAAK8CACHMAUAArwIAIfIBAQCuAgAh8wEBAK4CACH0AQEAwAIAIfUBAQDAAgAh9gEBAMACACH3AUAA1gIAIfgBQADWAgAh-QEBAMACACH6AQEAwAIAIQMAAAAHACABAAAIADACAAAJACAfBgAAvgIAIAcAAMICACAKAADOAgAgDAAAzwIAIK0BAADSAgAwrgEAAAsAEK8BAADSAgAwsAEBAK4CACHIAQAAxQLQASLLAUAArwIAIcwBQACvAgAh1gEBAK4CACHXAQEArgIAIdgBAQCuAgAh2gEAANMC2gEi3AEAANQC3AEi3QEIALwCACHeAQEArgIAId8BAQCuAgAh4AEBAK4CACHhAQAAoQIAIOIBAQDAAgAh4wEAAKECACDkAQEAwAIAIeUBAgDVAgAh5gEBAMACACHnAQEArgIAIegBAQDAAgAh6QFAANYCACHqAUAA1gIAIesBQADWAgAhDAYAALcEACAHAAC3BAAgCgAAswQAIAwAALQEACDiAQAA5QIAIOQBAADlAgAg5QEAAOUCACDmAQAA5QIAIOgBAADlAgAg6QEAAOUCACDqAQAA5QIAIOsBAADlAgAgHwYAAL4CACAHAADCAgAgCgAAzgIAIAwAAM8CACCtAQAA0gIAMK4BAAALABCvAQAA0gIAMLABAQAAAAHIAQAAxQLQASLLAUAArwIAIcwBQACvAgAh1gEBAAAAAdcBAQCuAgAh2AEBAK4CACHaAQAA0wLaASLcAQAA1ALcASLdAQgAvAIAId4BAQCuAgAh3wEBAK4CACHgAQEArgIAIeEBAAChAgAg4gEBAMACACHjAQAAoQIAIOQBAQDAAgAh5QECANUCACHmAQEAwAIAIecBAQCuAgAh6AEBAMACACHpAUAA1gIAIeoBQADWAgAh6wFAANYCACEDAAAACwAgAQAADAAwAgAADQAgGwQAAMsCACAFAADMAgAgCgAAzgIAIA4AAM0CACAPAADNAgAgEAAAzwIAIBIAANACACATAADQAgAgFAAA0QIAIK0BAADIAgAwrgEAAA8AEK8BAADIAgAwsAEBAK4CACHDAQEAwAIAIcsBQACvAgAhzAFAAK8CACHeAQEAwAIAId8BAQDAAgAh_gEBAK4CACH_AQEArgIAIYACIADJAgAhgQIBAMACACGCAgEAwAIAIYMCAQDAAgAhhAIBAMACACGGAgAAygKGAiKHAiAAyQIAIQEAAAAPACAMCAAAxgIAIAkAAL4CACCtAQAAxwIAMK4BAAARABCvAQAAxwIAMLABAQCuAgAhywFAAK8CACHMAUAArwIAIc0BAQCuAgAh0wEBAK4CACHUAQEArgIAIdUBAQDAAgAhAwgAALgEACAJAAC3BAAg1QEAAOUCACAMCAAAxgIAIAkAAL4CACCtAQAAxwIAMK4BAAARABCvAQAAxwIAMLABAQAAAAHLAUAArwIAIcwBQACvAgAhzQEBAK4CACHTAQEArgIAIdQBAQCuAgAh1QEBAMACACEDAAAAEQAgAQAAEgAwAgAAEwAgDAgAAMYCACALAAC-AgAgrQEAAMMCADCuAQAAFQAQrwEAAMMCADCwAQEArgIAIcsBQACvAgAhzQEBAK4CACHOAQEArgIAIdABAADEAtABI9EBAADFAtABItIBAQDAAgAhBAgAALgEACALAAC3BAAg0AEAAOUCACDSAQAA5QIAIAwIAADGAgAgCwAAvgIAIK0BAADDAgAwrgEAABUAEK8BAADDAgAwsAEBAAAAAcsBQACvAgAhzQEBAK4CACHOAQEArgIAIdABAADEAtABI9EBAADFAtABItIBAQDAAgAhAwAAABUAIAEAABYAMAIAABcAIAEAAAARACABAAAAFQAgAwAAAAsAIAEAAAwAMAIAAA0AIAMAAAARACABAAASADACAAATACADAAAAFQAgAQAAFgAwAgAAFwAgEAMAAL4CACARAADCAgAgrQEAAL8CADCuAQAAHgAQrwEAAL8CADCwAQEArgIAIbIBAQCuAgAhwwEBAK4CACHEAQEArgIAIcUBAQCuAgAhxgEBAMACACHIAQAAwQLIASLJAQEAwAIAIcoBAQDAAgAhywFAAK8CACHMAUAArwIAIQUDAAC3BAAgEQAAtwQAIMYBAADlAgAgyQEAAOUCACDKAQAA5QIAIBADAAC-AgAgEQAAwgIAIK0BAAC_AgAwrgEAAB4AEK8BAAC_AgAwsAEBAAAAAbIBAQCuAgAhwwEBAK4CACHEAQEArgIAIcUBAQCuAgAhxgEBAMACACHIAQAAwQLIASLJAQEAwAIAIcoBAQDAAgAhywFAAK8CACHMAUAArwIAIQMAAAAeACABAAAfADACAAAgACABAAAADwAgAwAAAB4AIAEAAB8AMAIAACAAIAsDAAC-AgAgrQEAALoCADCuAQAAJAAQrwEAALoCADCwAQEArgIAIbEBAQCuAgAhsgEBAK4CACG0AQAAuwK0ASK1AQgAvAIAIbYBAgC9AgAhtwFAAK8CACEBAwAAtwQAIAwDAAC-AgAgrQEAALoCADCuAQAAJAAQrwEAALoCADCwAQEAAAABsQEBAAAAAbIBAQCuAgAhtAEAALsCtAEitQEIALwCACG2AQIAvQIAIbcBQACvAgAhiAIAALkCACADAAAAJAAgAQAAJQAwAgAAJgAgAQAAAAMAIAEAAAAHACABAAAACwAgAQAAAAsAIAEAAAARACABAAAAFQAgAQAAAB4AIAEAAAAeACABAAAAJAAgAQAAAAEAIBAEAACwBAAgBQAAsQQAIAoAALMEACAOAACyBAAgDwAAsgQAIBAAALQEACASAAC1BAAgEwAAtQQAIBQAALYEACDDAQAA5QIAIN4BAADlAgAg3wEAAOUCACCBAgAA5QIAIIICAADlAgAggwIAAOUCACCEAgAA5QIAIAMAAAAPACABAAAyADACAAABACADAAAADwAgAQAAMgAwAgAAAQAgAwAAAA8AIAEAADIAMAIAAAEAIBgEAACnBAAgBQAAqAQAIAoAAKsEACAOAACpBAAgDwAAqgQAIBAAAKwEACASAACtBAAgEwAArgQAIBQAAK8EACCwAQEAAAABwwEBAAAAAcsBQAAAAAHMAUAAAAAB3gEBAAAAAd8BAQAAAAH-AQEAAAAB_wEBAAAAAYACIAAAAAGBAgEAAAABggIBAAAAAYMCAQAAAAGEAgEAAAABhgIAAACGAgKHAiAAAAABARoAADYAIA-wAQEAAAABwwEBAAAAAcsBQAAAAAHMAUAAAAAB3gEBAAAAAd8BAQAAAAH-AQEAAAAB_wEBAAAAAYACIAAAAAGBAgEAAAABggIBAAAAAYMCAQAAAAGEAgEAAAABhgIAAACGAgKHAiAAAAABARoAADgAMAEaAAA4ADAYBAAAvgMAIAUAAL8DACAKAADCAwAgDgAAwAMAIA8AAMEDACAQAADDAwAgEgAAxAMAIBMAAMUDACAUAADGAwAgsAEBAN4CACHDAQEA6QIAIcsBQADiAgAhzAFAAOICACHeAQEA6QIAId8BAQDpAgAh_gEBAN4CACH_AQEA3gIAIYACIAC8AwAhgQIBAOkCACGCAgEA6QIAIYMCAQDpAgAhhAIBAOkCACGGAgAAvQOGAiKHAiAAvAMAIQIAAAABACAaAAA7ACAPsAEBAN4CACHDAQEA6QIAIcsBQADiAgAhzAFAAOICACHeAQEA6QIAId8BAQDpAgAh_gEBAN4CACH_AQEA3gIAIYACIAC8AwAhgQIBAOkCACGCAgEA6QIAIYMCAQDpAgAhhAIBAOkCACGGAgAAvQOGAiKHAiAAvAMAIQIAAAAPACAaAAA9ACACAAAADwAgGgAAPQAgAwAAAAEAICEAADYAICIAADsAIAEAAAABACABAAAADwAgCg0AALkDACAnAAC7AwAgKAAAugMAIMMBAADlAgAg3gEAAOUCACDfAQAA5QIAIIECAADlAgAgggIAAOUCACCDAgAA5QIAIIQCAADlAgAgEq0BAACyAgAwrgEAAEQAEK8BAACyAgAwsAEBAP8BACHDAQEAjwIAIcsBQACDAgAhzAFAAIMCACHeAQEAjwIAId8BAQCPAgAh_gEBAP8BACH_AQEA_wEAIYACIACzAgAhgQIBAI8CACGCAgEAjwIAIYMCAQCPAgAhhAIBAI8CACGGAgAAtAKGAiKHAiAAswIAIQMAAAAPACABAABDADAmAABEACADAAAADwAgAQAAMgAwAgAAAQAgAQAAAAUAIAEAAAAFACADAAAAAwAgAQAABAAwAgAABQAgAwAAAAMAIAEAAAQAMAIAAAUAIAMAAAADACABAAAEADACAAAFACAJAwAAuAMAILABAQAAAAGyAQEAAAABywFAAAAAAcwBQAAAAAHxAUAAAAAB-wEBAAAAAfwBAQAAAAH9AQEAAAABARoAAEwAIAiwAQEAAAABsgEBAAAAAcsBQAAAAAHMAUAAAAAB8QFAAAAAAfsBAQAAAAH8AQEAAAAB_QEBAAAAAQEaAABOADABGgAATgAwCQMAALcDACCwAQEA3gIAIbIBAQDeAgAhywFAAOICACHMAUAA4gIAIfEBQADiAgAh-wEBAN4CACH8AQEA6QIAIf0BAQDpAgAhAgAAAAUAIBoAAFEAIAiwAQEA3gIAIbIBAQDeAgAhywFAAOICACHMAUAA4gIAIfEBQADiAgAh-wEBAN4CACH8AQEA6QIAIf0BAQDpAgAhAgAAAAMAIBoAAFMAIAIAAAADACAaAABTACADAAAABQAgIQAATAAgIgAAUQAgAQAAAAUAIAEAAAADACAFDQAAtAMAICcAALYDACAoAAC1AwAg_AEAAOUCACD9AQAA5QIAIAutAQAAsQIAMK4BAABaABCvAQAAsQIAMLABAQD_AQAhsgEBAP8BACHLAUAAgwIAIcwBQACDAgAh8QFAAIMCACH7AQEA_wEAIfwBAQCPAgAh_QEBAI8CACEDAAAAAwAgAQAAWQAwJgAAWgAgAwAAAAMAIAEAAAQAMAIAAAUAIAEAAAAJACABAAAACQAgAwAAAAcAIAEAAAgAMAIAAAkAIAMAAAAHACABAAAIADACAAAJACADAAAABwAgAQAACAAwAgAACQAgDgMAALMDACCwAQEAAAABsgEBAAAAAcsBQAAAAAHMAUAAAAAB8gEBAAAAAfMBAQAAAAH0AQEAAAAB9QEBAAAAAfYBAQAAAAH3AUAAAAAB-AFAAAAAAfkBAQAAAAH6AQEAAAABARoAAGIAIA2wAQEAAAABsgEBAAAAAcsBQAAAAAHMAUAAAAAB8gEBAAAAAfMBAQAAAAH0AQEAAAAB9QEBAAAAAfYBAQAAAAH3AUAAAAAB-AFAAAAAAfkBAQAAAAH6AQEAAAABARoAAGQAMAEaAABkADAOAwAAsgMAILABAQDeAgAhsgEBAN4CACHLAUAA4gIAIcwBQADiAgAh8gEBAN4CACHzAQEA3gIAIfQBAQDpAgAh9QEBAOkCACH2AQEA6QIAIfcBQACJAwAh-AFAAIkDACH5AQEA6QIAIfoBAQDpAgAhAgAAAAkAIBoAAGcAIA2wAQEA3gIAIbIBAQDeAgAhywFAAOICACHMAUAA4gIAIfIBAQDeAgAh8wEBAN4CACH0AQEA6QIAIfUBAQDpAgAh9gEBAOkCACH3AUAAiQMAIfgBQACJAwAh-QEBAOkCACH6AQEA6QIAIQIAAAAHACAaAABpACACAAAABwAgGgAAaQAgAwAAAAkAICEAAGIAICIAAGcAIAEAAAAJACABAAAABwAgCg0AAK8DACAnAACxAwAgKAAAsAMAIPQBAADlAgAg9QEAAOUCACD2AQAA5QIAIPcBAADlAgAg-AEAAOUCACD5AQAA5QIAIPoBAADlAgAgEK0BAACwAgAwrgEAAHAAEK8BAACwAgAwsAEBAP8BACGyAQEA_wEAIcsBQACDAgAhzAFAAIMCACHyAQEA_wEAIfMBAQD_AQAh9AEBAI8CACH1AQEAjwIAIfYBAQCPAgAh9wFAAKMCACH4AUAAowIAIfkBAQCPAgAh-gEBAI8CACEDAAAABwAgAQAAbwAwJgAAcAAgAwAAAAcAIAEAAAgAMAIAAAkAIAmtAQAArQIAMK4BAAB2ABCvAQAArQIAMLABAQAAAAHLAUAArwIAIcwBQACvAgAh7wEBAK4CACHwAQEArgIAIfEBQACvAgAhAQAAAHMAIAEAAABzACAJrQEAAK0CADCuAQAAdgAQrwEAAK0CADCwAQEArgIAIcsBQACvAgAhzAFAAK8CACHvAQEArgIAIfABAQCuAgAh8QFAAK8CACEAAwAAAHYAIAEAAHcAMAIAAHMAIAMAAAB2ACABAAB3ADACAABzACADAAAAdgAgAQAAdwAwAgAAcwAgBrABAQAAAAHLAUAAAAABzAFAAAAAAe8BAQAAAAHwAQEAAAAB8QFAAAAAAQEaAAB7ACAGsAEBAAAAAcsBQAAAAAHMAUAAAAAB7wEBAAAAAfABAQAAAAHxAUAAAAABARoAAH0AMAEaAAB9ADAGsAEBAN4CACHLAUAA4gIAIcwBQADiAgAh7wEBAN4CACHwAQEA3gIAIfEBQADiAgAhAgAAAHMAIBoAAIABACAGsAEBAN4CACHLAUAA4gIAIcwBQADiAgAh7wEBAN4CACHwAQEA3gIAIfEBQADiAgAhAgAAAHYAIBoAAIIBACACAAAAdgAgGgAAggEAIAMAAABzACAhAAB7ACAiAACAAQAgAQAAAHMAIAEAAAB2ACADDQAArAMAICcAAK4DACAoAACtAwAgCa0BAACsAgAwrgEAAIkBABCvAQAArAIAMLABAQD_AQAhywFAAIMCACHMAUAAgwIAIe8BAQD_AQAh8AEBAP8BACHxAUAAgwIAIQMAAAB2ACABAACIAQAwJgAAiQEAIAMAAAB2ACABAAB3ADACAABzACABAAAADQAgAQAAAA0AIAMAAAALACABAAAMADACAAANACADAAAACwAgAQAADAAwAgAADQAgAwAAAAsAIAEAAAwAMAIAAA0AIBwGAACoAwAgBwAAqQMAIAoAAKoDACAMAACrAwAgsAEBAAAAAcgBAAAA0AECywFAAAAAAcwBQAAAAAHWAQEAAAAB1wEBAAAAAdgBAQAAAAHaAQAAANoBAtwBAAAA3AEC3QEIAAAAAd4BAQAAAAHfAQEAAAAB4AEBAAAAAeEBAACmAwAg4gEBAAAAAeMBAACnAwAg5AEBAAAAAeUBAgAAAAHmAQEAAAAB5wEBAAAAAegBAQAAAAHpAUAAAAAB6gFAAAAAAesBQAAAAAEBGgAAkQEAIBiwAQEAAAAByAEAAADQAQLLAUAAAAABzAFAAAAAAdYBAQAAAAHXAQEAAAAB2AEBAAAAAdoBAAAA2gEC3AEAAADcAQLdAQgAAAAB3gEBAAAAAd8BAQAAAAHgAQEAAAAB4QEAAKYDACDiAQEAAAAB4wEAAKcDACDkAQEAAAAB5QECAAAAAeYBAQAAAAHnAQEAAAAB6AEBAAAAAekBQAAAAAHqAUAAAAAB6wFAAAAAAQEaAACTAQAwARoAAJMBADABAAAADwAgHAYAAIoDACAHAACLAwAgCgAAjAMAIAwAAI0DACCwAQEA3gIAIcgBAADzAtABIssBQADiAgAhzAFAAOICACHWAQEA3gIAIdcBAQDeAgAh2AEBAN4CACHaAQAAhAPaASLcAQAAhQPcASLdAQgA4AIAId4BAQDeAgAh3wEBAN4CACHgAQEA3gIAIeEBAACGAwAg4gEBAOkCACHjAQAAhwMAIOQBAQDpAgAh5QECAIgDACHmAQEA6QIAIecBAQDeAgAh6AEBAOkCACHpAUAAiQMAIeoBQACJAwAh6wFAAIkDACECAAAADQAgGgAAlwEAIBiwAQEA3gIAIcgBAADzAtABIssBQADiAgAhzAFAAOICACHWAQEA3gIAIdcBAQDeAgAh2AEBAN4CACHaAQAAhAPaASLcAQAAhQPcASLdAQgA4AIAId4BAQDeAgAh3wEBAN4CACHgAQEA3gIAIeEBAACGAwAg4gEBAOkCACHjAQAAhwMAIOQBAQDpAgAh5QECAIgDACHmAQEA6QIAIecBAQDeAgAh6AEBAOkCACHpAUAAiQMAIeoBQACJAwAh6wFAAIkDACECAAAACwAgGgAAmQEAIAIAAAALACAaAACZAQAgAQAAAA8AIAMAAAANACAhAACRAQAgIgAAlwEAIAEAAAANACABAAAACwAgDQ0AAP8CACAnAACCAwAgKAAAgQMAIGkAAIADACBqAACDAwAg4gEAAOUCACDkAQAA5QIAIOUBAADlAgAg5gEAAOUCACDoAQAA5QIAIOkBAADlAgAg6gEAAOUCACDrAQAA5QIAIButAQAAngIAMK4BAAChAQAQrwEAAJ4CADCwAQEA_wEAIcgBAACYAtABIssBQACDAgAhzAFAAIMCACHWAQEA_wEAIdcBAQD_AQAh2AEBAP8BACHaAQAAnwLaASLcAQAAoALcASLdAQgAgQIAId4BAQD_AQAh3wEBAP8BACHgAQEA_wEAIeEBAAChAgAg4gEBAI8CACHjAQAAoQIAIOQBAQCPAgAh5QECAKICACHmAQEAjwIAIecBAQD_AQAh6AEBAI8CACHpAUAAowIAIeoBQACjAgAh6wFAAKMCACEDAAAACwAgAQAAoAEAMCYAAKEBACADAAAACwAgAQAADAAwAgAADQAgAQAAABMAIAEAAAATACADAAAAEQAgAQAAEgAwAgAAEwAgAwAAABEAIAEAABIAMAIAABMAIAMAAAARACABAAASADACAAATACAJCAAA_QIAIAkAAP4CACCwAQEAAAABywFAAAAAAcwBQAAAAAHNAQEAAAAB0wEBAAAAAdQBAQAAAAHVAQEAAAABARoAAKkBACAHsAEBAAAAAcsBQAAAAAHMAUAAAAABzQEBAAAAAdMBAQAAAAHUAQEAAAAB1QEBAAAAAQEaAACrAQAwARoAAKsBADAJCAAA-wIAIAkAAPwCACCwAQEA3gIAIcsBQADiAgAhzAFAAOICACHNAQEA3gIAIdMBAQDeAgAh1AEBAN4CACHVAQEA6QIAIQIAAAATACAaAACuAQAgB7ABAQDeAgAhywFAAOICACHMAUAA4gIAIc0BAQDeAgAh0wEBAN4CACHUAQEA3gIAIdUBAQDpAgAhAgAAABEAIBoAALABACACAAAAEQAgGgAAsAEAIAMAAAATACAhAACpAQAgIgAArgEAIAEAAAATACABAAAAEQAgBA0AAPgCACAnAAD6AgAgKAAA-QIAINUBAADlAgAgCq0BAACdAgAwrgEAALcBABCvAQAAnQIAMLABAQD_AQAhywFAAIMCACHMAUAAgwIAIc0BAQD_AQAh0wEBAP8BACHUAQEA_wEAIdUBAQCPAgAhAwAAABEAIAEAALYBADAmAAC3AQAgAwAAABEAIAEAABIAMAIAABMAIAEAAAAXACABAAAAFwAgAwAAABUAIAEAABYAMAIAABcAIAMAAAAVACABAAAWADACAAAXACADAAAAFQAgAQAAFgAwAgAAFwAgCQgAAPYCACALAAD3AgAgsAEBAAAAAcsBQAAAAAHNAQEAAAABzgEBAAAAAdABAAAA0AED0QEAAADQAQLSAQEAAAABARoAAL8BACAHsAEBAAAAAcsBQAAAAAHNAQEAAAABzgEBAAAAAdABAAAA0AED0QEAAADQAQLSAQEAAAABARoAAMEBADABGgAAwQEAMAkIAAD0AgAgCwAA9QIAILABAQDeAgAhywFAAOICACHNAQEA3gIAIc4BAQDeAgAh0AEAAPIC0AEj0QEAAPMC0AEi0gEBAOkCACECAAAAFwAgGgAAxAEAIAewAQEA3gIAIcsBQADiAgAhzQEBAN4CACHOAQEA3gIAIdABAADyAtABI9EBAADzAtABItIBAQDpAgAhAgAAABUAIBoAAMYBACACAAAAFQAgGgAAxgEAIAMAAAAXACAhAAC_AQAgIgAAxAEAIAEAAAAXACABAAAAFQAgBQ0AAO8CACAnAADxAgAgKAAA8AIAINABAADlAgAg0gEAAOUCACAKrQEAAJYCADCuAQAAzQEAEK8BAACWAgAwsAEBAP8BACHLAUAAgwIAIc0BAQD_AQAhzgEBAP8BACHQAQAAlwLQASPRAQAAmALQASLSAQEAjwIAIQMAAAAVACABAADMAQAwJgAAzQEAIAMAAAAVACABAAAWADACAAAXACABAAAAIAAgAQAAACAAIAMAAAAeACABAAAfADACAAAgACADAAAAHgAgAQAAHwAwAgAAIAAgAwAAAB4AIAEAAB8AMAIAACAAIA0DAADtAgAgEQAA7gIAILABAQAAAAGyAQEAAAABwwEBAAAAAcQBAQAAAAHFAQEAAAABxgEBAAAAAcgBAAAAyAECyQEBAAAAAcoBAQAAAAHLAUAAAAABzAFAAAAAAQEaAADVAQAgC7ABAQAAAAGyAQEAAAABwwEBAAAAAcQBAQAAAAHFAQEAAAABxgEBAAAAAcgBAAAAyAECyQEBAAAAAcoBAQAAAAHLAUAAAAABzAFAAAAAAQEaAADXAQAwARoAANcBADABAAAADwAgDQMAAOsCACARAADsAgAgsAEBAN4CACGyAQEA3gIAIcMBAQDeAgAhxAEBAN4CACHFAQEA3gIAIcYBAQDpAgAhyAEAAOoCyAEiyQEBAOkCACHKAQEA6QIAIcsBQADiAgAhzAFAAOICACECAAAAIAAgGgAA2wEAIAuwAQEA3gIAIbIBAQDeAgAhwwEBAN4CACHEAQEA3gIAIcUBAQDeAgAhxgEBAOkCACHIAQAA6gLIASLJAQEA6QIAIcoBAQDpAgAhywFAAOICACHMAUAA4gIAIQIAAAAeACAaAADdAQAgAgAAAB4AIBoAAN0BACABAAAADwAgAwAAACAAICEAANUBACAiAADbAQAgAQAAACAAIAEAAAAeACAGDQAA5gIAICcAAOgCACAoAADnAgAgxgEAAOUCACDJAQAA5QIAIMoBAADlAgAgDq0BAACOAgAwrgEAAOUBABCvAQAAjgIAMLABAQD_AQAhsgEBAP8BACHDAQEA_wEAIcQBAQD_AQAhxQEBAP8BACHGAQEAjwIAIcgBAACQAsgBIskBAQCPAgAhygEBAI8CACHLAUAAgwIAIcwBQACDAgAhAwAAAB4AIAEAAOQBADAmAADlAQAgAwAAAB4AIAEAAB8AMAIAACAAIAEAAAAmACABAAAAJgAgAwAAACQAIAEAACUAMAIAACYAIAMAAAAkACABAAAlADACAAAmACADAAAAJAAgAQAAJQAwAgAAJgAgCAMAAOQCACCwAQEAAAABsQEBAAAAAbIBAQAAAAG0AQAAALQBArUBCAAAAAG2AQIAAAABtwFAAAAAAQEaAADtAQAgB7ABAQAAAAGxAQEAAAABsgEBAAAAAbQBAAAAtAECtQEIAAAAAbYBAgAAAAG3AUAAAAABARoAAO8BADABGgAA7wEAMAgDAADjAgAgsAEBAN4CACGxAQEA3gIAIbIBAQDeAgAhtAEAAN8CtAEitQEIAOACACG2AQIA4QIAIbcBQADiAgAhAgAAACYAIBoAAPIBACAHsAEBAN4CACGxAQEA3gIAIbIBAQDeAgAhtAEAAN8CtAEitQEIAOACACG2AQIA4QIAIbcBQADiAgAhAgAAACQAIBoAAPQBACACAAAAJAAgGgAA9AEAIAMAAAAmACAhAADtAQAgIgAA8gEAIAEAAAAmACABAAAAJAAgBQ0AANkCACAnAADcAgAgKAAA2wIAIGkAANoCACBqAADdAgAgCq0BAAD-AQAwrgEAAPsBABCvAQAA_gEAMLABAQD_AQAhsQEBAP8BACGyAQEA_wEAIbQBAACAArQBIrUBCACBAgAhtgECAIICACG3AUAAgwIAIQMAAAAkACABAAD6AQAwJgAA-wEAIAMAAAAkACABAAAlADACAAAmACAKrQEAAP4BADCuAQAA-wEAEK8BAAD-AQAwsAEBAP8BACGxAQEA_wEAIbIBAQD_AQAhtAEAAIACtAEitQEIAIECACG2AQIAggIAIbcBQACDAgAhDg0AAIUCACAnAACNAgAgKAAAjQIAILgBAQAAAAG5AQEAAAAEugEBAAAABLsBAQAAAAG8AQEAAAABvQEBAAAAAb4BAQAAAAG_AQEAjAIAIcABAQAAAAHBAQEAAAABwgEBAAAAAQcNAACFAgAgJwAAiwIAICgAAIsCACC4AQAAALQBArkBAAAAtAEIugEAAAC0AQi_AQAAigK0ASINDQAAhQIAICcAAIgCACAoAACIAgAgaQAAiAIAIGoAAIgCACC4AQgAAAABuQEIAAAABLoBCAAAAAS7AQgAAAABvAEIAAAAAb0BCAAAAAG-AQgAAAABvwEIAIkCACENDQAAhQIAICcAAIUCACAoAACFAgAgaQAAiAIAIGoAAIUCACC4AQIAAAABuQECAAAABLoBAgAAAAS7AQIAAAABvAECAAAAAb0BAgAAAAG-AQIAAAABvwECAIcCACELDQAAhQIAICcAAIYCACAoAACGAgAguAFAAAAAAbkBQAAAAAS6AUAAAAAEuwFAAAAAAbwBQAAAAAG9AUAAAAABvgFAAAAAAb8BQACEAgAhCw0AAIUCACAnAACGAgAgKAAAhgIAILgBQAAAAAG5AUAAAAAEugFAAAAABLsBQAAAAAG8AUAAAAABvQFAAAAAAb4BQAAAAAG_AUAAhAIAIQi4AQIAAAABuQECAAAABLoBAgAAAAS7AQIAAAABvAECAAAAAb0BAgAAAAG-AQIAAAABvwECAIUCACEIuAFAAAAAAbkBQAAAAAS6AUAAAAAEuwFAAAAAAbwBQAAAAAG9AUAAAAABvgFAAAAAAb8BQACGAgAhDQ0AAIUCACAnAACFAgAgKAAAhQIAIGkAAIgCACBqAACFAgAguAECAAAAAbkBAgAAAAS6AQIAAAAEuwECAAAAAbwBAgAAAAG9AQIAAAABvgECAAAAAb8BAgCHAgAhCLgBCAAAAAG5AQgAAAAEugEIAAAABLsBCAAAAAG8AQgAAAABvQEIAAAAAb4BCAAAAAG_AQgAiAIAIQ0NAACFAgAgJwAAiAIAICgAAIgCACBpAACIAgAgagAAiAIAILgBCAAAAAG5AQgAAAAEugEIAAAABLsBCAAAAAG8AQgAAAABvQEIAAAAAb4BCAAAAAG_AQgAiQIAIQcNAACFAgAgJwAAiwIAICgAAIsCACC4AQAAALQBArkBAAAAtAEIugEAAAC0AQi_AQAAigK0ASIEuAEAAAC0AQK5AQAAALQBCLoBAAAAtAEIvwEAAIsCtAEiDg0AAIUCACAnAACNAgAgKAAAjQIAILgBAQAAAAG5AQEAAAAEugEBAAAABLsBAQAAAAG8AQEAAAABvQEBAAAAAb4BAQAAAAG_AQEAjAIAIcABAQAAAAHBAQEAAAABwgEBAAAAAQu4AQEAAAABuQEBAAAABLoBAQAAAAS7AQEAAAABvAEBAAAAAb0BAQAAAAG-AQEAAAABvwEBAI0CACHAAQEAAAABwQEBAAAAAcIBAQAAAAEOrQEAAI4CADCuAQAA5QEAEK8BAACOAgAwsAEBAP8BACGyAQEA_wEAIcMBAQD_AQAhxAEBAP8BACHFAQEA_wEAIcYBAQCPAgAhyAEAAJACyAEiyQEBAI8CACHKAQEAjwIAIcsBQACDAgAhzAFAAIMCACEODQAAlAIAICcAAJUCACAoAACVAgAguAEBAAAAAbkBAQAAAAW6AQEAAAAFuwEBAAAAAbwBAQAAAAG9AQEAAAABvgEBAAAAAb8BAQCTAgAhwAEBAAAAAcEBAQAAAAHCAQEAAAABBw0AAIUCACAnAACSAgAgKAAAkgIAILgBAAAAyAECuQEAAADIAQi6AQAAAMgBCL8BAACRAsgBIgcNAACFAgAgJwAAkgIAICgAAJICACC4AQAAAMgBArkBAAAAyAEIugEAAADIAQi_AQAAkQLIASIEuAEAAADIAQK5AQAAAMgBCLoBAAAAyAEIvwEAAJICyAEiDg0AAJQCACAnAACVAgAgKAAAlQIAILgBAQAAAAG5AQEAAAAFugEBAAAABbsBAQAAAAG8AQEAAAABvQEBAAAAAb4BAQAAAAG_AQEAkwIAIcABAQAAAAHBAQEAAAABwgEBAAAAAQi4AQIAAAABuQECAAAABboBAgAAAAW7AQIAAAABvAECAAAAAb0BAgAAAAG-AQIAAAABvwECAJQCACELuAEBAAAAAbkBAQAAAAW6AQEAAAAFuwEBAAAAAbwBAQAAAAG9AQEAAAABvgEBAAAAAb8BAQCVAgAhwAEBAAAAAcEBAQAAAAHCAQEAAAABCq0BAACWAgAwrgEAAM0BABCvAQAAlgIAMLABAQD_AQAhywFAAIMCACHNAQEA_wEAIc4BAQD_AQAh0AEAAJcC0AEj0QEAAJgC0AEi0gEBAI8CACEHDQAAlAIAICcAAJwCACAoAACcAgAguAEAAADQAQO5AQAAANABCboBAAAA0AEJvwEAAJsC0AEjBw0AAIUCACAnAACaAgAgKAAAmgIAILgBAAAA0AECuQEAAADQAQi6AQAAANABCL8BAACZAtABIgcNAACFAgAgJwAAmgIAICgAAJoCACC4AQAAANABArkBAAAA0AEIugEAAADQAQi_AQAAmQLQASIEuAEAAADQAQK5AQAAANABCLoBAAAA0AEIvwEAAJoC0AEiBw0AAJQCACAnAACcAgAgKAAAnAIAILgBAAAA0AEDuQEAAADQAQm6AQAAANABCb8BAACbAtABIwS4AQAAANABA7kBAAAA0AEJugEAAADQAQm_AQAAnALQASMKrQEAAJ0CADCuAQAAtwEAEK8BAACdAgAwsAEBAP8BACHLAUAAgwIAIcwBQACDAgAhzQEBAP8BACHTAQEA_wEAIdQBAQD_AQAh1QEBAI8CACEbrQEAAJ4CADCuAQAAoQEAEK8BAACeAgAwsAEBAP8BACHIAQAAmALQASLLAUAAgwIAIcwBQACDAgAh1gEBAP8BACHXAQEA_wEAIdgBAQD_AQAh2gEAAJ8C2gEi3AEAAKAC3AEi3QEIAIECACHeAQEA_wEAId8BAQD_AQAh4AEBAP8BACHhAQAAoQIAIOIBAQCPAgAh4wEAAKECACDkAQEAjwIAIeUBAgCiAgAh5gEBAI8CACHnAQEA_wEAIegBAQCPAgAh6QFAAKMCACHqAUAAowIAIesBQACjAgAhBw0AAIUCACAnAACrAgAgKAAAqwIAILgBAAAA2gECuQEAAADaAQi6AQAAANoBCL8BAACqAtoBIgcNAACFAgAgJwAAqQIAICgAAKkCACC4AQAAANwBArkBAAAA3AEIugEAAADcAQi_AQAAqALcASIEuAEBAAAABewBAQAAAAHtAQEAAAAE7gEBAAAABA0NAACUAgAgJwAAlAIAICgAAJQCACBpAACnAgAgagAAlAIAILgBAgAAAAG5AQIAAAAFugECAAAABbsBAgAAAAG8AQIAAAABvQECAAAAAb4BAgAAAAG_AQIApgIAIQsNAACUAgAgJwAApQIAICgAAKUCACC4AUAAAAABuQFAAAAABboBQAAAAAW7AUAAAAABvAFAAAAAAb0BQAAAAAG-AUAAAAABvwFAAKQCACELDQAAlAIAICcAAKUCACAoAAClAgAguAFAAAAAAbkBQAAAAAW6AUAAAAAFuwFAAAAAAbwBQAAAAAG9AUAAAAABvgFAAAAAAb8BQACkAgAhCLgBQAAAAAG5AUAAAAAFugFAAAAABbsBQAAAAAG8AUAAAAABvQFAAAAAAb4BQAAAAAG_AUAApQIAIQ0NAACUAgAgJwAAlAIAICgAAJQCACBpAACnAgAgagAAlAIAILgBAgAAAAG5AQIAAAAFugECAAAABbsBAgAAAAG8AQIAAAABvQECAAAAAb4BAgAAAAG_AQIApgIAIQi4AQgAAAABuQEIAAAABboBCAAAAAW7AQgAAAABvAEIAAAAAb0BCAAAAAG-AQgAAAABvwEIAKcCACEHDQAAhQIAICcAAKkCACAoAACpAgAguAEAAADcAQK5AQAAANwBCLoBAAAA3AEIvwEAAKgC3AEiBLgBAAAA3AECuQEAAADcAQi6AQAAANwBCL8BAACpAtwBIgcNAACFAgAgJwAAqwIAICgAAKsCACC4AQAAANoBArkBAAAA2gEIugEAAADaAQi_AQAAqgLaASIEuAEAAADaAQK5AQAAANoBCLoBAAAA2gEIvwEAAKsC2gEiCa0BAACsAgAwrgEAAIkBABCvAQAArAIAMLABAQD_AQAhywFAAIMCACHMAUAAgwIAIe8BAQD_AQAh8AEBAP8BACHxAUAAgwIAIQmtAQAArQIAMK4BAAB2ABCvAQAArQIAMLABAQCuAgAhywFAAK8CACHMAUAArwIAIe8BAQCuAgAh8AEBAK4CACHxAUAArwIAIQu4AQEAAAABuQEBAAAABLoBAQAAAAS7AQEAAAABvAEBAAAAAb0BAQAAAAG-AQEAAAABvwEBAI0CACHAAQEAAAABwQEBAAAAAcIBAQAAAAEIuAFAAAAAAbkBQAAAAAS6AUAAAAAEuwFAAAAAAbwBQAAAAAG9AUAAAAABvgFAAAAAAb8BQACGAgAhEK0BAACwAgAwrgEAAHAAEK8BAACwAgAwsAEBAP8BACGyAQEA_wEAIcsBQACDAgAhzAFAAIMCACHyAQEA_wEAIfMBAQD_AQAh9AEBAI8CACH1AQEAjwIAIfYBAQCPAgAh9wFAAKMCACH4AUAAowIAIfkBAQCPAgAh-gEBAI8CACELrQEAALECADCuAQAAWgAQrwEAALECADCwAQEA_wEAIbIBAQD_AQAhywFAAIMCACHMAUAAgwIAIfEBQACDAgAh-wEBAP8BACH8AQEAjwIAIf0BAQCPAgAhEq0BAACyAgAwrgEAAEQAEK8BAACyAgAwsAEBAP8BACHDAQEAjwIAIcsBQACDAgAhzAFAAIMCACHeAQEAjwIAId8BAQCPAgAh_gEBAP8BACH_AQEA_wEAIYACIACzAgAhgQIBAI8CACGCAgEAjwIAIYMCAQCPAgAhhAIBAI8CACGGAgAAtAKGAiKHAiAAswIAIQUNAACFAgAgJwAAuAIAICgAALgCACC4ASAAAAABvwEgALcCACEHDQAAhQIAICcAALYCACAoAAC2AgAguAEAAACGAgK5AQAAAIYCCLoBAAAAhgIIvwEAALUChgIiBw0AAIUCACAnAAC2AgAgKAAAtgIAILgBAAAAhgICuQEAAACGAgi6AQAAAIYCCL8BAAC1AoYCIgS4AQAAAIYCArkBAAAAhgIIugEAAACGAgi_AQAAtgKGAiIFDQAAhQIAICcAALgCACAoAAC4AgAguAEgAAAAAb8BIAC3AgAhArgBIAAAAAG_ASAAuAIAIQKyAQEAAAABtAEAAAC0AQILAwAAvgIAIK0BAAC6AgAwrgEAACQAEK8BAAC6AgAwsAEBAK4CACGxAQEArgIAIbIBAQCuAgAhtAEAALsCtAEitQEIALwCACG2AQIAvQIAIbcBQACvAgAhBLgBAAAAtAECuQEAAAC0AQi6AQAAALQBCL8BAACLArQBIgi4AQgAAAABuQEIAAAABLoBCAAAAAS7AQgAAAABvAEIAAAAAb0BCAAAAAG-AQgAAAABvwEIAIgCACEIuAECAAAAAbkBAgAAAAS6AQIAAAAEuwECAAAAAbwBAgAAAAG9AQIAAAABvgECAAAAAb8BAgCFAgAhHQQAAMsCACAFAADMAgAgCgAAzgIAIA4AAM0CACAPAADNAgAgEAAAzwIAIBIAANACACATAADQAgAgFAAA0QIAIK0BAADIAgAwrgEAAA8AEK8BAADIAgAwsAEBAK4CACHDAQEAwAIAIcsBQACvAgAhzAFAAK8CACHeAQEAwAIAId8BAQDAAgAh_gEBAK4CACH_AQEArgIAIYACIADJAgAhgQIBAMACACGCAgEAwAIAIYMCAQDAAgAhhAIBAMACACGGAgAAygKGAiKHAiAAyQIAIYwCAAAPACCNAgAADwAgEAMAAL4CACARAADCAgAgrQEAAL8CADCuAQAAHgAQrwEAAL8CADCwAQEArgIAIbIBAQCuAgAhwwEBAK4CACHEAQEArgIAIcUBAQCuAgAhxgEBAMACACHIAQAAwQLIASLJAQEAwAIAIcoBAQDAAgAhywFAAK8CACHMAUAArwIAIQu4AQEAAAABuQEBAAAABboBAQAAAAW7AQEAAAABvAEBAAAAAb0BAQAAAAG-AQEAAAABvwEBAJUCACHAAQEAAAABwQEBAAAAAcIBAQAAAAEEuAEAAADIAQK5AQAAAMgBCLoBAAAAyAEIvwEAAJICyAEiHQQAAMsCACAFAADMAgAgCgAAzgIAIA4AAM0CACAPAADNAgAgEAAAzwIAIBIAANACACATAADQAgAgFAAA0QIAIK0BAADIAgAwrgEAAA8AEK8BAADIAgAwsAEBAK4CACHDAQEAwAIAIcsBQACvAgAhzAFAAK8CACHeAQEAwAIAId8BAQDAAgAh_gEBAK4CACH_AQEArgIAIYACIADJAgAhgQIBAMACACGCAgEAwAIAIYMCAQDAAgAhhAIBAMACACGGAgAAygKGAiKHAiAAyQIAIYwCAAAPACCNAgAADwAgDAgAAMYCACALAAC-AgAgrQEAAMMCADCuAQAAFQAQrwEAAMMCADCwAQEArgIAIcsBQACvAgAhzQEBAK4CACHOAQEArgIAIdABAADEAtABI9EBAADFAtABItIBAQDAAgAhBLgBAAAA0AEDuQEAAADQAQm6AQAAANABCb8BAACcAtABIwS4AQAAANABArkBAAAA0AEIugEAAADQAQi_AQAAmgLQASIhBgAAvgIAIAcAAMICACAKAADOAgAgDAAAzwIAIK0BAADSAgAwrgEAAAsAEK8BAADSAgAwsAEBAK4CACHIAQAAxQLQASLLAUAArwIAIcwBQACvAgAh1gEBAK4CACHXAQEArgIAIdgBAQCuAgAh2gEAANMC2gEi3AEAANQC3AEi3QEIALwCACHeAQEArgIAId8BAQCuAgAh4AEBAK4CACHhAQAAoQIAIOIBAQDAAgAh4wEAAKECACDkAQEAwAIAIeUBAgDVAgAh5gEBAMACACHnAQEArgIAIegBAQDAAgAh6QFAANYCACHqAUAA1gIAIesBQADWAgAhjAIAAAsAII0CAAALACAMCAAAxgIAIAkAAL4CACCtAQAAxwIAMK4BAAARABCvAQAAxwIAMLABAQCuAgAhywFAAK8CACHMAUAArwIAIc0BAQCuAgAh0wEBAK4CACHUAQEArgIAIdUBAQDAAgAhGwQAAMsCACAFAADMAgAgCgAAzgIAIA4AAM0CACAPAADNAgAgEAAAzwIAIBIAANACACATAADQAgAgFAAA0QIAIK0BAADIAgAwrgEAAA8AEK8BAADIAgAwsAEBAK4CACHDAQEAwAIAIcsBQACvAgAhzAFAAK8CACHeAQEAwAIAId8BAQDAAgAh_gEBAK4CACH_AQEArgIAIYACIADJAgAhgQIBAMACACGCAgEAwAIAIYMCAQDAAgAhhAIBAMACACGGAgAAygKGAiKHAiAAyQIAIQK4ASAAAAABvwEgALgCACEEuAEAAACGAgK5AQAAAIYCCLoBAAAAhgIIvwEAALYChgIiA4kCAAADACCKAgAAAwAgiwIAAAMAIAOJAgAABwAgigIAAAcAIIsCAAAHACADiQIAAAsAIIoCAAALACCLAgAACwAgA4kCAAARACCKAgAAEQAgiwIAABEAIAOJAgAAFQAgigIAABUAIIsCAAAVACADiQIAAB4AIIoCAAAeACCLAgAAHgAgA4kCAAAkACCKAgAAJAAgiwIAACQAIB8GAAC-AgAgBwAAwgIAIAoAAM4CACAMAADPAgAgrQEAANICADCuAQAACwAQrwEAANICADCwAQEArgIAIcgBAADFAtABIssBQACvAgAhzAFAAK8CACHWAQEArgIAIdcBAQCuAgAh2AEBAK4CACHaAQAA0wLaASLcAQAA1ALcASLdAQgAvAIAId4BAQCuAgAh3wEBAK4CACHgAQEArgIAIeEBAAChAgAg4gEBAMACACHjAQAAoQIAIOQBAQDAAgAh5QECANUCACHmAQEAwAIAIecBAQCuAgAh6AEBAMACACHpAUAA1gIAIeoBQADWAgAh6wFAANYCACEEuAEAAADaAQK5AQAAANoBCLoBAAAA2gEIvwEAAKsC2gEiBLgBAAAA3AECuQEAAADcAQi6AQAAANwBCL8BAACpAtwBIgi4AQIAAAABuQECAAAABboBAgAAAAW7AQIAAAABvAECAAAAAb0BAgAAAAG-AQIAAAABvwECAJQCACEIuAFAAAAAAbkBQAAAAAW6AUAAAAAFuwFAAAAAAbwBQAAAAAG9AUAAAAABvgFAAAAAAb8BQAClAgAhEQMAAL4CACCtAQAA1wIAMK4BAAAHABCvAQAA1wIAMLABAQCuAgAhsgEBAK4CACHLAUAArwIAIcwBQACvAgAh8gEBAK4CACHzAQEArgIAIfQBAQDAAgAh9QEBAMACACH2AQEAwAIAIfcBQADWAgAh-AFAANYCACH5AQEAwAIAIfoBAQDAAgAhDAMAAL4CACCtAQAA2AIAMK4BAAADABCvAQAA2AIAMLABAQCuAgAhsgEBAK4CACHLAUAArwIAIcwBQACvAgAh8QFAAK8CACH7AQEArgIAIfwBAQDAAgAh_QEBAMACACEAAAAAAAGRAgEAAAABAZECAAAAtAECBZECCAAAAAGXAggAAAABmAIIAAAAAZkCCAAAAAGaAggAAAABBZECAgAAAAGXAgIAAAABmAICAAAAAZkCAgAAAAGaAgIAAAABAZECQAAAAAEFIQAA9gQAICIAAPkEACCOAgAA9wQAII8CAAD4BAAglAIAAAEAIAMhAAD2BAAgjgIAAPcEACCUAgAAAQAgAAAAAAGRAgEAAAABAZECAAAAyAECBSEAAO4EACAiAAD0BAAgjgIAAO8EACCPAgAA8wQAIJQCAAABACAHIQAA7AQAICIAAPEEACCOAgAA7QQAII8CAADwBAAgkgIAAA8AIJMCAAAPACCUAgAAAQAgAyEAAO4EACCOAgAA7wQAIJQCAAABACADIQAA7AQAII4CAADtBAAglAIAAAEAIAAAAAGRAgAAANABAwGRAgAAANABAgUhAADkBAAgIgAA6gQAII4CAADlBAAgjwIAAOkEACCUAgAADQAgBSEAAOIEACAiAADnBAAgjgIAAOMEACCPAgAA5gQAIJQCAAABACADIQAA5AQAII4CAADlBAAglAIAAA0AIAMhAADiBAAgjgIAAOMEACCUAgAAAQAgAAAABSEAANoEACAiAADgBAAgjgIAANsEACCPAgAA3wQAIJQCAAANACAFIQAA2AQAICIAAN0EACCOAgAA2QQAII8CAADcBAAglAIAAAEAIAMhAADaBAAgjgIAANsEACCUAgAADQAgAyEAANgEACCOAgAA2QQAIJQCAAABACAAAAAAAAGRAgAAANoBAgGRAgAAANwBAgKRAgEAAAAEmwIBAAAABQKRAgEAAAAEmwIBAAAABQWRAgIAAAABlwICAAAAAZgCAgAAAAGZAgIAAAABmgICAAAAAQGRAkAAAAABBSEAAM4EACAiAADWBAAgjgIAAM8EACCPAgAA1QQAIJQCAAABACAHIQAAzAQAICIAANMEACCOAgAAzQQAII8CAADSBAAgkgIAAA8AIJMCAAAPACCUAgAAAQAgCyEAAJoDADAiAACfAwAwjgIAAJsDADCPAgAAnAMAMJACAACdAwAgkQIAAJ4DADCSAgAAngMAMJMCAACeAwAwlAIAAJ4DADCVAgAAoAMAMJYCAAChAwAwCyEAAI4DADAiAACTAwAwjgIAAI8DADCPAgAAkAMAMJACAACRAwAgkQIAAJIDADCSAgAAkgMAMJMCAACSAwAwlAIAAJIDADCVAgAAlAMAMJYCAACVAwAwBwsAAPcCACCwAQEAAAABywFAAAAAAc4BAQAAAAHQAQAAANABA9EBAAAA0AEC0gEBAAAAAQIAAAAXACAhAACZAwAgAwAAABcAICEAAJkDACAiAACYAwAgARoAANEEADAMCAAAxgIAIAsAAL4CACCtAQAAwwIAMK4BAAAVABCvAQAAwwIAMLABAQAAAAHLAUAArwIAIc0BAQCuAgAhzgEBAK4CACHQAQAAxALQASPRAQAAxQLQASLSAQEAwAIAIQIAAAAXACAaAACYAwAgAgAAAJYDACAaAACXAwAgCq0BAACVAwAwrgEAAJYDABCvAQAAlQMAMLABAQCuAgAhywFAAK8CACHNAQEArgIAIc4BAQCuAgAh0AEAAMQC0AEj0QEAAMUC0AEi0gEBAMACACEKrQEAAJUDADCuAQAAlgMAEK8BAACVAwAwsAEBAK4CACHLAUAArwIAIc0BAQCuAgAhzgEBAK4CACHQAQAAxALQASPRAQAAxQLQASLSAQEAwAIAIQawAQEA3gIAIcsBQADiAgAhzgEBAN4CACHQAQAA8gLQASPRAQAA8wLQASLSAQEA6QIAIQcLAAD1AgAgsAEBAN4CACHLAUAA4gIAIc4BAQDeAgAh0AEAAPIC0AEj0QEAAPMC0AEi0gEBAOkCACEHCwAA9wIAILABAQAAAAHLAUAAAAABzgEBAAAAAdABAAAA0AED0QEAAADQAQLSAQEAAAABBwkAAP4CACCwAQEAAAABywFAAAAAAcwBQAAAAAHTAQEAAAAB1AEBAAAAAdUBAQAAAAECAAAAEwAgIQAApQMAIAMAAAATACAhAAClAwAgIgAApAMAIAEaAADQBAAwDAgAAMYCACAJAAC-AgAgrQEAAMcCADCuAQAAEQAQrwEAAMcCADCwAQEAAAABywFAAK8CACHMAUAArwIAIc0BAQCuAgAh0wEBAK4CACHUAQEArgIAIdUBAQDAAgAhAgAAABMAIBoAAKQDACACAAAAogMAIBoAAKMDACAKrQEAAKEDADCuAQAAogMAEK8BAAChAwAwsAEBAK4CACHLAUAArwIAIcwBQACvAgAhzQEBAK4CACHTAQEArgIAIdQBAQCuAgAh1QEBAMACACEKrQEAAKEDADCuAQAAogMAEK8BAAChAwAwsAEBAK4CACHLAUAArwIAIcwBQACvAgAhzQEBAK4CACHTAQEArgIAIdQBAQCuAgAh1QEBAMACACEGsAEBAN4CACHLAUAA4gIAIcwBQADiAgAh0wEBAN4CACHUAQEA3gIAIdUBAQDpAgAhBwkAAPwCACCwAQEA3gIAIcsBQADiAgAhzAFAAOICACHTAQEA3gIAIdQBAQDeAgAh1QEBAOkCACEHCQAA_gIAILABAQAAAAHLAUAAAAABzAFAAAAAAdMBAQAAAAHUAQEAAAAB1QEBAAAAAQGRAgEAAAAEAZECAQAAAAQDIQAAzgQAII4CAADPBAAglAIAAAEAIAMhAADMBAAgjgIAAM0EACCUAgAAAQAgBCEAAJoDADCOAgAAmwMAMJACAACdAwAglAIAAJ4DADAEIQAAjgMAMI4CAACPAwAwkAIAAJEDACCUAgAAkgMAMAAAAAAAAAUhAADHBAAgIgAAygQAII4CAADIBAAgjwIAAMkEACCUAgAAAQAgAyEAAMcEACCOAgAAyAQAIJQCAAABACAAAAAFIQAAwgQAICIAAMUEACCOAgAAwwQAII8CAADEBAAglAIAAAEAIAMhAADCBAAgjgIAAMMEACCUAgAAAQAgAAAAAZECIAAAAAEBkQIAAACGAgILIQAAmwQAMCIAAKAEADCOAgAAnAQAMI8CAACdBAAwkAIAAJ4EACCRAgAAnwQAMJICAACfBAAwkwIAAJ8EADCUAgAAnwQAMJUCAAChBAAwlgIAAKIEADALIQAAjwQAMCIAAJQEADCOAgAAkAQAMI8CAACRBAAwkAIAAJIEACCRAgAAkwQAMJICAACTBAAwkwIAAJMEADCUAgAAkwQAMJUCAACVBAAwlgIAAJYEADALIQAAhgQAMCIAAIoEADCOAgAAhwQAMI8CAACIBAAwkAIAAIkEACCRAgAA_gMAMJICAAD-AwAwkwIAAP4DADCUAgAA_gMAMJUCAACLBAAwlgIAAIEEADALIQAA-gMAMCIAAP8DADCOAgAA-wMAMI8CAAD8AwAwkAIAAP0DACCRAgAA_gMAMJICAAD-AwAwkwIAAP4DADCUAgAA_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_QIAILABAQAAAAHLAUAAAAABzAFAAAAAAc0BAQAAAAHUAQEAAAAB1QEBAAAAAQIAAAATACAhAAD5AwAgAwAAABMAICEAAPkDACAiAAD4AwAgARoAAL0EADACAAAAEwAgGgAA-AMAIAIAAACiAwAgGgAA9wMAIAawAQEA3gIAIcsBQADiAgAhzAFAAOICACHNAQEA3gIAIdQBAQDeAgAh1QEBAOkCACEHCAAA-wIAILABAQDeAgAhywFAAOICACHMAUAA4gIAIc0BAQDeAgAh1AEBAN4CACHVAQEA6QIAIQcIAAD9AgAgsAEBAAAAAcsBQAAAAAHMAUAAAAABzQEBAAAAAdQBAQAAAAHVAQEAAAABGgYAAKgDACAKAACqAwAgDAAAqwMAILABAQAAAAHIAQAAANABAssBQAAAAAHMAUAAAAAB1gEBAAAAAdcBAQAAAAHYAQEAAAAB2gEAAADaAQLcAQAAANwBAt0BCAAAAAHeAQEAAAAB3wEBAAAAAeABAQAAAAHhAQAApgMAIOIBAQAAAAHjAQAApwMAIOQBAQAAAAHlAQIAAAAB5gEBAAAAAecBAQAAAAHpAUAAAAAB6gFAAAAAAesBQAAAAAECAAAADQAgIQAAhQQAIAMAAAANACAhAACFBAAgIgAAhAQAIAEaAAC8BAAwHwYAAL4CACAHAADCAgAgCgAAzgIAIAwAAM8CACCtAQAA0gIAMK4BAAALABCvAQAA0gIAMLABAQAAAAHIAQAAxQLQASLLAUAArwIAIcwBQACvAgAh1gEBAAAAAdcBAQCuAgAh2AEBAK4CACHaAQAA0wLaASLcAQAA1ALcASLdAQgAvAIAId4BAQCuAgAh3wEBAK4CACHgAQEArgIAIeEBAAChAgAg4gEBAMACACHjAQAAoQIAIOQBAQDAAgAh5QECANUCACHmAQEAwAIAIecBAQCuAgAh6AEBAMACACHpAUAA1gIAIeoBQADWAgAh6wFAANYCACECAAAADQAgGgAAhAQAIAIAAACCBAAgGgAAgwQAIButAQAAgQQAMK4BAACCBAAQrwEAAIEEADCwAQEArgIAIcgBAADFAtABIssBQACvAgAhzAFAAK8CACHWAQEArgIAIdcBAQCuAgAh2AEBAK4CACHaAQAA0wLaASLcAQAA1ALcASLdAQgAvAIAId4BAQCuAgAh3wEBAK4CACHgAQEArgIAIeEBAAChAgAg4gEBAMACACHjAQAAoQIAIOQBAQDAAgAh5QECANUCACHmAQEAwAIAIecBAQCuAgAh6AEBAMACACHpAUAA1gIAIeoBQADWAgAh6wFAANYCACEbrQEAAIEEADCuAQAAggQAEK8BAACBBAAwsAEBAK4CACHIAQAAxQLQASLLAUAArwIAIcwBQACvAgAh1gEBAK4CACHXAQEArgIAIdgBAQCuAgAh2gEAANMC2gEi3AEAANQC3AEi3QEIALwCACHeAQEArgIAId8BAQCuAgAh4AEBAK4CACHhAQAAoQIAIOIBAQDAAgAh4wEAAKECACDkAQEAwAIAIeUBAgDVAgAh5gEBAMACACHnAQEArgIAIegBAQDAAgAh6QFAANYCACHqAUAA1gIAIesBQADWAgAhF7ABAQDeAgAhyAEAAPMC0AEiywFAAOICACHMAUAA4gIAIdYBAQDeAgAh1wEBAN4CACHYAQEA3gIAIdoBAACEA9oBItwBAACFA9wBIt0BCADgAgAh3gEBAN4CACHfAQEA3gIAIeABAQDeAgAh4QEAAIYDACDiAQEA6QIAIeMBAACHAwAg5AEBAOkCACHlAQIAiAMAIeYBAQDpAgAh5wEBAN4CACHpAUAAiQMAIeoBQACJAwAh6wFAAIkDACEaBgAAigMAIAoAAIwDACAMAACNAwAgsAEBAN4CACHIAQAA8wLQASLLAUAA4gIAIcwBQADiAgAh1gEBAN4CACHXAQEA3gIAIdgBAQDeAgAh2gEAAIQD2gEi3AEAAIUD3AEi3QEIAOACACHeAQEA3gIAId8BAQDeAgAh4AEBAN4CACHhAQAAhgMAIOIBAQDpAgAh4wEAAIcDACDkAQEA6QIAIeUBAgCIAwAh5gEBAOkCACHnAQEA3gIAIekBQACJAwAh6gFAAIkDACHrAUAAiQMAIRoGAACoAwAgCgAAqgMAIAwAAKsDACCwAQEAAAAByAEAAADQAQLLAUAAAAABzAFAAAAAAdYBAQAAAAHXAQEAAAAB2AEBAAAAAdoBAAAA2gEC3AEAAADcAQLdAQgAAAAB3gEBAAAAAd8BAQAAAAHgAQEAAAAB4QEAAKYDACDiAQEAAAAB4wEAAKcDACDkAQEAAAAB5QECAAAAAeYBAQAAAAHnAQEAAAAB6QFAAAAAAeoBQAAAAAHrAUAAAAABGgcAAKkDACAKAACqAwAgDAAAqwMAILABAQAAAAHIAQAAANABAssBQAAAAAHMAUAAAAAB1gEBAAAAAdcBAQAAAAHYAQEAAAAB2gEAAADaAQLcAQAAANwBAt0BCAAAAAHeAQEAAAAB3wEBAAAAAeABAQAAAAHhAQAApgMAIOIBAQAAAAHjAQAApwMAIOQBAQAAAAHlAQIAAAAB5gEBAAAAAegBAQAAAAHpAUAAAAAB6gFAAAAAAesBQAAAAAECAAAADQAgIQAAjgQAIAMAAAANACAhAACOBAAgIgAAjQQAIAEaAAC7BAAwAgAAAA0AIBoAAI0EACACAAAAggQAIBoAAIwEACAXsAEBAN4CACHIAQAA8wLQASLLAUAA4gIAIcwBQADiAgAh1gEBAN4CACHXAQEA3gIAIdgBAQDeAgAh2gEAAIQD2gEi3AEAAIUD3AEi3QEIAOACACHeAQEA3gIAId8BAQDeAgAh4AEBAN4CACHhAQAAhgMAIOIBAQDpAgAh4wEAAIcDACDkAQEA6QIAIeUBAgCIAwAh5gEBAOkCACHoAQEA6QIAIekBQACJAwAh6gFAAIkDACHrAUAAiQMAIRoHAACLAwAgCgAAjAMAIAwAAI0DACCwAQEA3gIAIcgBAADzAtABIssBQADiAgAhzAFAAOICACHWAQEA3gIAIdcBAQDeAgAh2AEBAN4CACHaAQAAhAPaASLcAQAAhQPcASLdAQgA4AIAId4BAQDeAgAh3wEBAN4CACHgAQEA3gIAIeEBAACGAwAg4gEBAOkCACHjAQAAhwMAIOQBAQDpAgAh5QECAIgDACHmAQEA6QIAIegBAQDpAgAh6QFAAIkDACHqAUAAiQMAIesBQACJAwAhGgcAAKkDACAKAACqAwAgDAAAqwMAILABAQAAAAHIAQAAANABAssBQAAAAAHMAUAAAAAB1gEBAAAAAdcBAQAAAAHYAQEAAAAB2gEAAADaAQLcAQAAANwBAt0BCAAAAAHeAQEAAAAB3wEBAAAAAeABAQAAAAHhAQAApgMAIOIBAQAAAAHjAQAApwMAIOQBAQAAAAHlAQIAAAAB5gEBAAAAAegBAQAAAAHpAUAAAAAB6gFAAAAAAesBQAAAAAEMsAEBAAAAAcsBQAAAAAHMAUAAAAAB8gEBAAAAAfMBAQAAAAH0AQEAAAAB9QEBAAAAAfYBAQAAAAH3AUAAAAAB-AFAAAAAAfkBAQAAAAH6AQEAAAABAgAAAAkAICEAAJoEACADAAAACQAgIQAAmgQAICIAAJkEACABGgAAugQAMBEDAAC-AgAgrQEAANcCADCuAQAABwAQrwEAANcCADCwAQEAAAABsgEBAK4CACHLAUAArwIAIcwBQACvAgAh8gEBAK4CACHzAQEArgIAIfQBAQDAAgAh9QEBAMACACH2AQEAwAIAIfcBQADWAgAh-AFAANYCACH5AQEAwAIAIfoBAQDAAgAhAgAAAAkAIBoAAJkEACACAAAAlwQAIBoAAJgEACAQrQEAAJYEADCuAQAAlwQAEK8BAACWBAAwsAEBAK4CACGyAQEArgIAIcsBQACvAgAhzAFAAK8CACHyAQEArgIAIfMBAQCuAgAh9AEBAMACACH1AQEAwAIAIfYBAQDAAgAh9wFAANYCACH4AUAA1gIAIfkBAQDAAgAh-gEBAMACACEQrQEAAJYEADCuAQAAlwQAEK8BAACWBAAwsAEBAK4CACGyAQEArgIAIcsBQACvAgAhzAFAAK8CACHyAQEArgIAIfMBAQCuAgAh9AEBAMACACH1AQEAwAIAIfYBAQDAAgAh9wFAANYCACH4AUAA1gIAIfkBAQDAAgAh-gEBAMACACEMsAEBAN4CACHLAUAA4gIAIcwBQADiAgAh8gEBAN4CACHzAQEA3gIAIfQBAQDpAgAh9QEBAOkCACH2AQEA6QIAIfcBQACJAwAh-AFAAIkDACH5AQEA6QIAIfoBAQDpAgAhDLABAQDeAgAhywFAAOICACHMAUAA4gIAIfIBAQDeAgAh8wEBAN4CACH0AQEA6QIAIfUBAQDpAgAh9gEBAOkCACH3AUAAiQMAIfgBQACJAwAh-QEBAOkCACH6AQEA6QIAIQywAQEAAAABywFAAAAAAcwBQAAAAAHyAQEAAAAB8wEBAAAAAfQBAQAAAAH1AQEAAAAB9gEBAAAAAfcBQAAAAAH4AUAAAAAB-QEBAAAAAfoBAQAAAAEHsAEBAAAAAcsBQAAAAAHMAUAAAAAB8QFAAAAAAfsBAQAAAAH8AQEAAAAB_QEBAAAAAQIAAAAFACAhAACmBAAgAwAAAAUAICEAAKYEACAiAAClBAAgARoAALkEADAMAwAAvgIAIK0BAADYAgAwrgEAAAMAEK8BAADYAgAwsAEBAAAAAbIBAQCuAgAhywFAAK8CACHMAUAArwIAIfEBQACvAgAh-wEBAAAAAfwBAQDAAgAh_QEBAMACACECAAAABQAgGgAApQQAIAIAAACjBAAgGgAApAQAIAutAQAAogQAMK4BAACjBAAQrwEAAKIEADCwAQEArgIAIbIBAQCuAgAhywFAAK8CACHMAUAArwIAIfEBQACvAgAh-wEBAK4CACH8AQEAwAIAIf0BAQDAAgAhC60BAACiBAAwrgEAAKMEABCvAQAAogQAMLABAQCuAgAhsgEBAK4CACHLAUAArwIAIcwBQACvAgAh8QFAAK8CACH7AQEArgIAIfwBAQDAAgAh_QEBAMACACEHsAEBAN4CACHLAUAA4gIAIcwBQADiAgAh8QFAAOICACH7AQEA3gIAIfwBAQDpAgAh_QEBAOkCACEHsAEBAN4CACHLAUAA4gIAIcwBQADiAgAh8QFAAOICACH7AQEA3gIAIfwBAQDpAgAh_QEBAOkCACEHsAEBAAAAAcsBQAAAAAHMAUAAAAAB8QFAAAAAAfsBAQAAAAH8AQEAAAAB_QEBAAAAAQQhAACbBAAwjgIAAJwEADCQAgAAngQAIJQCAACfBAAwBCEAAI8EADCOAgAAkAQAMJACAACSBAAglAIAAJMEADAEIQAAhgQAMI4CAACHBAAwkAIAAIkEACCUAgAA_gMAMAQhAAD6AwAwjgIAAPsDADCQAgAA_QMAIJQCAAD-AwAwBCEAAPEDADCOAgAA8gMAMJACAAD0AwAglAIAAJ4DADAEIQAA6AMAMI4CAADpAwAwkAIAAOsDACCUAgAAkgMAMAQhAADfAwAwjgIAAOADADCQAgAA4gMAIJQCAADXAwAwBCEAANMDADCOAgAA1AMAMJACAADWAwAglAIAANcDADAEIQAAxwMAMI4CAADIAwAwkAIAAMoDACCUAgAAywMAMAAAAAAAAAAQBAAAsAQAIAUAALEEACAKAACzBAAgDgAAsgQAIA8AALIEACAQAAC0BAAgEgAAtQQAIBMAALUEACAUAAC2BAAgwwEAAOUCACDeAQAA5QIAIN8BAADlAgAggQIAAOUCACCCAgAA5QIAIIMCAADlAgAghAIAAOUCACAMBgAAtwQAIAcAALcEACAKAACzBAAgDAAAtAQAIOIBAADlAgAg5AEAAOUCACDlAQAA5QIAIOYBAADlAgAg6AEAAOUCACDpAQAA5QIAIOoBAADlAgAg6wEAAOUCACAHsAEBAAAAAcsBQAAAAAHMAUAAAAAB8QFAAAAAAfsBAQAAAAH8AQEAAAAB_QEBAAAAAQywAQEAAAABywFAAAAAAcwBQAAAAAHyAQEAAAAB8wEBAAAAAfQBAQAAAAH1AQEAAAAB9gEBAAAAAfcBQAAAAAH4AUAAAAAB-QEBAAAAAfoBAQAAAAEXsAEBAAAAAcgBAAAA0AECywFAAAAAAcwBQAAAAAHWAQEAAAAB1wEBAAAAAdgBAQAAAAHaAQAAANoBAtwBAAAA3AEC3QEIAAAAAd4BAQAAAAHfAQEAAAAB4AEBAAAAAeEBAACmAwAg4gEBAAAAAeMBAACnAwAg5AEBAAAAAeUBAgAAAAHmAQEAAAAB6AEBAAAAAekBQAAAAAHqAUAAAAAB6wFAAAAAARewAQEAAAAByAEAAADQAQLLAUAAAAABzAFAAAAAAdYBAQAAAAHXAQEAAAAB2AEBAAAAAdoBAAAA2gEC3AEAAADcAQLdAQgAAAAB3gEBAAAAAd8BAQAAAAHgAQEAAAAB4QEAAKYDACDiAQEAAAAB4wEAAKcDACDkAQEAAAAB5QECAAAAAeYBAQAAAAHnAQEAAAAB6QFAAAAAAeoBQAAAAAHrAUAAAAABBrABAQAAAAHLAUAAAAABzAFAAAAAAc0BAQAAAAHUAQEAAAAB1QEBAAAAAQawAQEAAAABywFAAAAAAc0BAQAAAAHQAQAAANABA9EBAAAA0AEC0gEBAAAAAQqwAQEAAAABwwEBAAAAAcQBAQAAAAHFAQEAAAABxgEBAAAAAcgBAAAAyAECyQEBAAAAAcoBAQAAAAHLAUAAAAABzAFAAAAAAQqwAQEAAAABsgEBAAAAAcMBAQAAAAHEAQEAAAABxQEBAAAAAcYBAQAAAAHIAQAAAMgBAskBAQAAAAHLAUAAAAABzAFAAAAAAQawAQEAAAABsQEBAAAAAbQBAAAAtAECtQEIAAAAAbYBAgAAAAG3AUAAAAABFwUAAKgEACAKAACrBAAgDgAAqQQAIA8AAKoEACAQAACsBAAgEgAArQQAIBMAAK4EACAUAACvBAAgsAEBAAAAAcMBAQAAAAHLAUAAAAABzAFAAAAAAd4BAQAAAAHfAQEAAAAB_gEBAAAAAf8BAQAAAAGAAiAAAAABgQIBAAAAAYICAQAAAAGDAgEAAAABhAIBAAAAAYYCAAAAhgIChwIgAAAAAQIAAAABACAhAADCBAAgAwAAAA8AICEAAMIEACAiAADGBAAgGQAAAA8AIAUAAL8DACAKAADCAwAgDgAAwAMAIA8AAMEDACAQAADDAwAgEgAAxAMAIBMAAMUDACAUAADGAwAgGgAAxgQAILABAQDeAgAhwwEBAOkCACHLAUAA4gIAIcwBQADiAgAh3gEBAOkCACHfAQEA6QIAIf4BAQDeAgAh_wEBAN4CACGAAiAAvAMAIYECAQDpAgAhggIBAOkCACGDAgEA6QIAIYQCAQDpAgAhhgIAAL0DhgIihwIgALwDACEXBQAAvwMAIAoAAMIDACAOAADAAwAgDwAAwQMAIBAAAMMDACASAADEAwAgEwAAxQMAIBQAAMYDACCwAQEA3gIAIcMBAQDpAgAhywFAAOICACHMAUAA4gIAId4BAQDpAgAh3wEBAOkCACH-AQEA3gIAIf8BAQDeAgAhgAIgALwDACGBAgEA6QIAIYICAQDpAgAhgwIBAOkCACGEAgEA6QIAIYYCAAC9A4YCIocCIAC8AwAhFwQAAKcEACAKAACrBAAgDgAAqQQAIA8AAKoEACAQAACsBAAgEgAArQQAIBMAAK4EACAUAACvBAAgsAEBAAAAAcMBAQAAAAHLAUAAAAABzAFAAAAAAd4BAQAAAAHfAQEAAAAB_gEBAAAAAf8BAQAAAAGAAiAAAAABgQIBAAAAAYICAQAAAAGDAgEAAAABhAIBAAAAAYYCAAAAhgIChwIgAAAAAQIAAAABACAhAADHBAAgAwAAAA8AICEAAMcEACAiAADLBAAgGQAAAA8AIAQAAL4DACAKAADCAwAgDgAAwAMAIA8AAMEDACAQAADDAwAgEgAAxAMAIBMAAMUDACAUAADGAwAgGgAAywQAILABAQDeAgAhwwEBAOkCACHLAUAA4gIAIcwBQADiAgAh3gEBAOkCACHfAQEA6QIAIf4BAQDeAgAh_wEBAN4CACGAAiAAvAMAIYECAQDpAgAhggIBAOkCACGDAgEA6QIAIYQCAQDpAgAhhgIAAL0DhgIihwIgALwDACEXBAAAvgMAIAoAAMIDACAOAADAAwAgDwAAwQMAIBAAAMMDACASAADEAwAgEwAAxQMAIBQAAMYDACCwAQEA3gIAIcMBAQDpAgAhywFAAOICACHMAUAA4gIAId4BAQDpAgAh3wEBAOkCACH-AQEA3gIAIf8BAQDeAgAhgAIgALwDACGBAgEA6QIAIYICAQDpAgAhgwIBAOkCACGEAgEA6QIAIYYCAAC9A4YCIocCIAC8AwAhFwQAAKcEACAFAACoBAAgCgAAqwQAIA4AAKkEACAQAACsBAAgEgAArQQAIBMAAK4EACAUAACvBAAgsAEBAAAAAcMBAQAAAAHLAUAAAAABzAFAAAAAAd4BAQAAAAHfAQEAAAAB_gEBAAAAAf8BAQAAAAGAAiAAAAABgQIBAAAAAYICAQAAAAGDAgEAAAABhAIBAAAAAYYCAAAAhgIChwIgAAAAAQIAAAABACAhAADMBAAgFwQAAKcEACAFAACoBAAgCgAAqwQAIA8AAKoEACAQAACsBAAgEgAArQQAIBMAAK4EACAUAACvBAAgsAEBAAAAAcMBAQAAAAHLAUAAAAABzAFAAAAAAd4BAQAAAAHfAQEAAAAB_gEBAAAAAf8BAQAAAAGAAiAAAAABgQIBAAAAAYICAQAAAAGDAgEAAAABhAIBAAAAAYYCAAAAhgIChwIgAAAAAQIAAAABACAhAADOBAAgBrABAQAAAAHLAUAAAAABzAFAAAAAAdMBAQAAAAHUAQEAAAAB1QEBAAAAAQawAQEAAAABywFAAAAAAc4BAQAAAAHQAQAAANABA9EBAAAA0AEC0gEBAAAAAQMAAAAPACAhAADMBAAgIgAA1AQAIBkAAAAPACAEAAC-AwAgBQAAvwMAIAoAAMIDACAOAADAAwAgEAAAwwMAIBIAAMQDACATAADFAwAgFAAAxgMAIBoAANQEACCwAQEA3gIAIcMBAQDpAgAhywFAAOICACHMAUAA4gIAId4BAQDpAgAh3wEBAOkCACH-AQEA3gIAIf8BAQDeAgAhgAIgALwDACGBAgEA6QIAIYICAQDpAgAhgwIBAOkCACGEAgEA6QIAIYYCAAC9A4YCIocCIAC8AwAhFwQAAL4DACAFAAC_AwAgCgAAwgMAIA4AAMADACAQAADDAwAgEgAAxAMAIBMAAMUDACAUAADGAwAgsAEBAN4CACHDAQEA6QIAIcsBQADiAgAhzAFAAOICACHeAQEA6QIAId8BAQDpAgAh_gEBAN4CACH_AQEA3gIAIYACIAC8AwAhgQIBAOkCACGCAgEA6QIAIYMCAQDpAgAhhAIBAOkCACGGAgAAvQOGAiKHAiAAvAMAIQMAAAAPACAhAADOBAAgIgAA1wQAIBkAAAAPACAEAAC-AwAgBQAAvwMAIAoAAMIDACAPAADBAwAgEAAAwwMAIBIAAMQDACATAADFAwAgFAAAxgMAIBoAANcEACCwAQEA3gIAIcMBAQDpAgAhywFAAOICACHMAUAA4gIAId4BAQDpAgAh3wEBAOkCACH-AQEA3gIAIf8BAQDeAgAhgAIgALwDACGBAgEA6QIAIYICAQDpAgAhgwIBAOkCACGEAgEA6QIAIYYCAAC9A4YCIocCIAC8AwAhFwQAAL4DACAFAAC_AwAgCgAAwgMAIA8AAMEDACAQAADDAwAgEgAAxAMAIBMAAMUDACAUAADGAwAgsAEBAN4CACHDAQEA6QIAIcsBQADiAgAhzAFAAOICACHeAQEA6QIAId8BAQDpAgAh_gEBAN4CACH_AQEA3gIAIYACIAC8AwAhgQIBAOkCACGCAgEA6QIAIYMCAQDpAgAhhAIBAOkCACGGAgAAvQOGAiKHAiAAvAMAIRcEAACnBAAgBQAAqAQAIA4AAKkEACAPAACqBAAgEAAArAQAIBIAAK0EACATAACuBAAgFAAArwQAILABAQAAAAHDAQEAAAABywFAAAAAAcwBQAAAAAHeAQEAAAAB3wEBAAAAAf4BAQAAAAH_AQEAAAABgAIgAAAAAYECAQAAAAGCAgEAAAABgwIBAAAAAYQCAQAAAAGGAgAAAIYCAocCIAAAAAECAAAAAQAgIQAA2AQAIBsGAACoAwAgBwAAqQMAIAwAAKsDACCwAQEAAAAByAEAAADQAQLLAUAAAAABzAFAAAAAAdYBAQAAAAHXAQEAAAAB2AEBAAAAAdoBAAAA2gEC3AEAAADcAQLdAQgAAAAB3gEBAAAAAd8BAQAAAAHgAQEAAAAB4QEAAKYDACDiAQEAAAAB4wEAAKcDACDkAQEAAAAB5QECAAAAAeYBAQAAAAHnAQEAAAAB6AEBAAAAAekBQAAAAAHqAUAAAAAB6wFAAAAAAQIAAAANACAhAADaBAAgAwAAAA8AICEAANgEACAiAADeBAAgGQAAAA8AIAQAAL4DACAFAAC_AwAgDgAAwAMAIA8AAMEDACAQAADDAwAgEgAAxAMAIBMAAMUDACAUAADGAwAgGgAA3gQAILABAQDeAgAhwwEBAOkCACHLAUAA4gIAIcwBQADiAgAh3gEBAOkCACHfAQEA6QIAIf4BAQDeAgAh_wEBAN4CACGAAiAAvAMAIYECAQDpAgAhggIBAOkCACGDAgEA6QIAIYQCAQDpAgAhhgIAAL0DhgIihwIgALwDACEXBAAAvgMAIAUAAL8DACAOAADAAwAgDwAAwQMAIBAAAMMDACASAADEAwAgEwAAxQMAIBQAAMYDACCwAQEA3gIAIcMBAQDpAgAhywFAAOICACHMAUAA4gIAId4BAQDpAgAh3wEBAOkCACH-AQEA3gIAIf8BAQDeAgAhgAIgALwDACGBAgEA6QIAIYICAQDpAgAhgwIBAOkCACGEAgEA6QIAIYYCAAC9A4YCIocCIAC8AwAhAwAAAAsAICEAANoEACAiAADhBAAgHQAAAAsAIAYAAIoDACAHAACLAwAgDAAAjQMAIBoAAOEEACCwAQEA3gIAIcgBAADzAtABIssBQADiAgAhzAFAAOICACHWAQEA3gIAIdcBAQDeAgAh2AEBAN4CACHaAQAAhAPaASLcAQAAhQPcASLdAQgA4AIAId4BAQDeAgAh3wEBAN4CACHgAQEA3gIAIeEBAACGAwAg4gEBAOkCACHjAQAAhwMAIOQBAQDpAgAh5QECAIgDACHmAQEA6QIAIecBAQDeAgAh6AEBAOkCACHpAUAAiQMAIeoBQACJAwAh6wFAAIkDACEbBgAAigMAIAcAAIsDACAMAACNAwAgsAEBAN4CACHIAQAA8wLQASLLAUAA4gIAIcwBQADiAgAh1gEBAN4CACHXAQEA3gIAIdgBAQDeAgAh2gEAAIQD2gEi3AEAAIUD3AEi3QEIAOACACHeAQEA3gIAId8BAQDeAgAh4AEBAN4CACHhAQAAhgMAIOIBAQDpAgAh4wEAAIcDACDkAQEA6QIAIeUBAgCIAwAh5gEBAOkCACHnAQEA3gIAIegBAQDpAgAh6QFAAIkDACHqAUAAiQMAIesBQACJAwAhFwQAAKcEACAFAACoBAAgCgAAqwQAIA4AAKkEACAPAACqBAAgEgAArQQAIBMAAK4EACAUAACvBAAgsAEBAAAAAcMBAQAAAAHLAUAAAAABzAFAAAAAAd4BAQAAAAHfAQEAAAAB_gEBAAAAAf8BAQAAAAGAAiAAAAABgQIBAAAAAYICAQAAAAGDAgEAAAABhAIBAAAAAYYCAAAAhgIChwIgAAAAAQIAAAABACAhAADiBAAgGwYAAKgDACAHAACpAwAgCgAAqgMAILABAQAAAAHIAQAAANABAssBQAAAAAHMAUAAAAAB1gEBAAAAAdcBAQAAAAHYAQEAAAAB2gEAAADaAQLcAQAAANwBAt0BCAAAAAHeAQEAAAAB3wEBAAAAAeABAQAAAAHhAQAApgMAIOIBAQAAAAHjAQAApwMAIOQBAQAAAAHlAQIAAAAB5gEBAAAAAecBAQAAAAHoAQEAAAAB6QFAAAAAAeoBQAAAAAHrAUAAAAABAgAAAA0AICEAAOQEACADAAAADwAgIQAA4gQAICIAAOgEACAZAAAADwAgBAAAvgMAIAUAAL8DACAKAADCAwAgDgAAwAMAIA8AAMEDACASAADEAwAgEwAAxQMAIBQAAMYDACAaAADoBAAgsAEBAN4CACHDAQEA6QIAIcsBQADiAgAhzAFAAOICACHeAQEA6QIAId8BAQDpAgAh_gEBAN4CACH_AQEA3gIAIYACIAC8AwAhgQIBAOkCACGCAgEA6QIAIYMCAQDpAgAhhAIBAOkCACGGAgAAvQOGAiKHAiAAvAMAIRcEAAC-AwAgBQAAvwMAIAoAAMIDACAOAADAAwAgDwAAwQMAIBIAAMQDACATAADFAwAgFAAAxgMAILABAQDeAgAhwwEBAOkCACHLAUAA4gIAIcwBQADiAgAh3gEBAOkCACHfAQEA6QIAIf4BAQDeAgAh_wEBAN4CACGAAiAAvAMAIYECAQDpAgAhggIBAOkCACGDAgEA6QIAIYQCAQDpAgAhhgIAAL0DhgIihwIgALwDACEDAAAACwAgIQAA5AQAICIAAOsEACAdAAAACwAgBgAAigMAIAcAAIsDACAKAACMAwAgGgAA6wQAILABAQDeAgAhyAEAAPMC0AEiywFAAOICACHMAUAA4gIAIdYBAQDeAgAh1wEBAN4CACHYAQEA3gIAIdoBAACEA9oBItwBAACFA9wBIt0BCADgAgAh3gEBAN4CACHfAQEA3gIAIeABAQDeAgAh4QEAAIYDACDiAQEA6QIAIeMBAACHAwAg5AEBAOkCACHlAQIAiAMAIeYBAQDpAgAh5wEBAN4CACHoAQEA6QIAIekBQACJAwAh6gFAAIkDACHrAUAAiQMAIRsGAACKAwAgBwAAiwMAIAoAAIwDACCwAQEA3gIAIcgBAADzAtABIssBQADiAgAhzAFAAOICACHWAQEA3gIAIdcBAQDeAgAh2AEBAN4CACHaAQAAhAPaASLcAQAAhQPcASLdAQgA4AIAId4BAQDeAgAh3wEBAN4CACHgAQEA3gIAIeEBAACGAwAg4gEBAOkCACHjAQAAhwMAIOQBAQDpAgAh5QECAIgDACHmAQEA6QIAIecBAQDeAgAh6AEBAOkCACHpAUAAiQMAIeoBQACJAwAh6wFAAIkDACEXBAAApwQAIAUAAKgEACAKAACrBAAgDgAAqQQAIA8AAKoEACAQAACsBAAgEgAArQQAIBQAAK8EACCwAQEAAAABwwEBAAAAAcsBQAAAAAHMAUAAAAAB3gEBAAAAAd8BAQAAAAH-AQEAAAAB_wEBAAAAAYACIAAAAAGBAgEAAAABggIBAAAAAYMCAQAAAAGEAgEAAAABhgIAAACGAgKHAiAAAAABAgAAAAEAICEAAOwEACAXBAAApwQAIAUAAKgEACAKAACrBAAgDgAAqQQAIA8AAKoEACAQAACsBAAgEwAArgQAIBQAAK8EACCwAQEAAAABwwEBAAAAAcsBQAAAAAHMAUAAAAAB3gEBAAAAAd8BAQAAAAH-AQEAAAAB_wEBAAAAAYACIAAAAAGBAgEAAAABggIBAAAAAYMCAQAAAAGEAgEAAAABhgIAAACGAgKHAiAAAAABAgAAAAEAICEAAO4EACADAAAADwAgIQAA7AQAICIAAPIEACAZAAAADwAgBAAAvgMAIAUAAL8DACAKAADCAwAgDgAAwAMAIA8AAMEDACAQAADDAwAgEgAAxAMAIBQAAMYDACAaAADyBAAgsAEBAN4CACHDAQEA6QIAIcsBQADiAgAhzAFAAOICACHeAQEA6QIAId8BAQDpAgAh_gEBAN4CACH_AQEA3gIAIYACIAC8AwAhgQIBAOkCACGCAgEA6QIAIYMCAQDpAgAhhAIBAOkCACGGAgAAvQOGAiKHAiAAvAMAIRcEAAC-AwAgBQAAvwMAIAoAAMIDACAOAADAAwAgDwAAwQMAIBAAAMMDACASAADEAwAgFAAAxgMAILABAQDeAgAhwwEBAOkCACHLAUAA4gIAIcwBQADiAgAh3gEBAOkCACHfAQEA6QIAIf4BAQDeAgAh_wEBAN4CACGAAiAAvAMAIYECAQDpAgAhggIBAOkCACGDAgEA6QIAIYQCAQDpAgAhhgIAAL0DhgIihwIgALwDACEDAAAADwAgIQAA7gQAICIAAPUEACAZAAAADwAgBAAAvgMAIAUAAL8DACAKAADCAwAgDgAAwAMAIA8AAMEDACAQAADDAwAgEwAAxQMAIBQAAMYDACAaAAD1BAAgsAEBAN4CACHDAQEA6QIAIcsBQADiAgAhzAFAAOICACHeAQEA6QIAId8BAQDpAgAh_gEBAN4CACH_AQEA3gIAIYACIAC8AwAhgQIBAOkCACGCAgEA6QIAIYMCAQDpAgAhhAIBAOkCACGGAgAAvQOGAiKHAiAAvAMAIRcEAAC-AwAgBQAAvwMAIAoAAMIDACAOAADAAwAgDwAAwQMAIBAAAMMDACATAADFAwAgFAAAxgMAILABAQDeAgAhwwEBAOkCACHLAUAA4gIAIcwBQADiAgAh3gEBAOkCACHfAQEA6QIAIf4BAQDeAgAh_wEBAN4CACGAAiAAvAMAIYECAQDpAgAhggIBAOkCACGDAgEA6QIAIYQCAQDpAgAhhgIAAL0DhgIihwIgALwDACEXBAAApwQAIAUAAKgEACAKAACrBAAgDgAAqQQAIA8AAKoEACAQAACsBAAgEgAArQQAIBMAAK4EACCwAQEAAAABwwEBAAAAAcsBQAAAAAHMAUAAAAAB3gEBAAAAAd8BAQAAAAH-AQEAAAAB_wEBAAAAAYACIAAAAAGBAgEAAAABggIBAAAAAYMCAQAAAAGEAgEAAAABhgIAAACGAgKHAiAAAAABAgAAAAEAICEAAPYEACADAAAADwAgIQAA9gQAICIAAPoEACAZAAAADwAgBAAAvgMAIAUAAL8DACAKAADCAwAgDgAAwAMAIA8AAMEDACAQAADDAwAgEgAAxAMAIBMAAMUDACAaAAD6BAAgsAEBAN4CACHDAQEA6QIAIcsBQADiAgAhzAFAAOICACHeAQEA6QIAId8BAQDpAgAh_gEBAN4CACH_AQEA3gIAIYACIAC8AwAhgQIBAOkCACGCAgEA6QIAIYMCAQDpAgAhhAIBAOkCACGGAgAAvQOGAiKHAiAAvAMAIRcEAAC-AwAgBQAAvwMAIAoAAMIDACAOAADAAwAgDwAAwQMAIBAAAMMDACASAADEAwAgEwAAxQMAILABAQDeAgAhwwEBAOkCACHLAUAA4gIAIcwBQADiAgAh3gEBAOkCACHfAQEA6QIAIf4BAQDeAgAh_wEBAN4CACGAAiAAvAMAIYECAQDpAgAhggIBAOkCACGDAgEA6QIAIYQCAQDpAgAhhgIAAL0DhgIihwIgALwDACEKBAYCBQoDChwFDQAKDg4EDxsEEB0GEiEIEyMIFCcJAQMAAQEDAAEFBgABBxABChQFDBgGDQAHAggABAkAAQIIAAQLAAECChkADBoAAgMAAREiAQEDAAEJBCgABSkACiwADioADysAEC0AEi4AEy8AFDAAAAAAAw0ADycAECgAEQAAAAMNAA8nABAoABEBAwABAQMAAQMNABYnABcoABgAAAADDQAWJwAXKAAYAQMAAQEDAAEDDQAdJwAeKAAfAAAAAw0AHScAHigAHwAAAAMNACUnACYoACcAAAADDQAlJwAmKAAnAgYAAQeWAQECBgABB5wBAQUNACwnAC8oADBpAC1qAC4AAAAAAAUNACwnAC8oADBpAC1qAC4CCAAECQABAggABAkAAQMNADUnADYoADcAAAADDQA1JwA2KAA3AggABAsAAQIIAAQLAAEDDQA8JwA9KAA-AAAAAw0APCcAPSgAPgIDAAER2gEBAgMAARHgAQEDDQBDJwBEKABFAAAAAw0AQycARCgARQEDAAEBAwABBQ0ASicATSgATmkAS2oATAAAAAAABQ0ASicATSgATmkAS2oATBUCARYxARczARg0ARk1ARs3ARw5Cx06DB48AR8-CyA_DSNAASRBASVCCylFDipGEitHAixIAi1JAi5KAi9LAjBNAjFPCzJQEzNSAjRUCzVVFDZWAjdXAjhYCzlbFTpcGTtdAzxeAz1fAz5gAz9hA0BjA0FlC0JmGkNoA0RqC0VrG0ZsA0dtA0huC0lxHEpyIEt0IUx1IU14IU55IU96IVB8IVF-C1J_IlOBASFUgwELVYQBI1aFASFXhgEhWIcBC1mKASRaiwEoW4wBBFyNAQRdjgEEXo8BBF-QAQRgkgEEYZQBC2KVASljmAEEZJoBC2WbASpmnQEEZ54BBGifAQtrogErbKMBMW2kAQVupQEFb6YBBXCnAQVxqAEFcqoBBXOsAQt0rQEyda8BBXaxAQt3sgEzeLMBBXm0AQV6tQELe7gBNHy5ATh9ugEGfrsBBn-8AQaAAb0BBoEBvgEGggHAAQaDAcIBC4QBwwE5hQHFAQaGAccBC4cByAE6iAHJAQaJAcoBBooBywELiwHOATuMAc8BP40B0AEIjgHRAQiPAdIBCJAB0wEIkQHUAQiSAdYBCJMB2AELlAHZAUCVAdwBCJYB3gELlwHfAUGYAeEBCJkB4gEImgHjAQubAeYBQpwB5wFGnQHoAQmeAekBCZ8B6gEJoAHrAQmhAewBCaIB7gEJowHwAQukAfEBR6UB8wEJpgH1AQunAfYBSKgB9wEJqQH4AQmqAfkBC6sB_AFJrAH9AU8"
};
async function decodeBase64AsWasm(wasmBase64) {
  const { Buffer } = await import("buffer");
  const wasmArray = Buffer.from(wasmBase64, "base64");
  return new WebAssembly.Module(wasmArray);
}
config.compilerWasm = {
  getRuntime: async () => await import("@prisma/client/runtime/query_compiler_fast_bg.postgresql.mjs"),
  getQueryCompilerWasmModule: async () => {
    const { wasm } = await import("@prisma/client/runtime/query_compiler_fast_bg.postgresql.wasm-base64.mjs");
    return await decodeBase64AsWasm(wasm);
  },
  importName: "./query_compiler_fast_bg.js"
};
function getPrismaClientClass() {
  return runtime.getPrismaClient(config);
}

// src/generated/prisma/internal/prismaNamespace.ts
import * as runtime2 from "@prisma/client/runtime/client";
var getExtensionContext = runtime2.Extensions.getExtensionContext;
var NullTypes2 = {
  DbNull: runtime2.NullTypes.DbNull,
  JsonNull: runtime2.NullTypes.JsonNull,
  AnyNull: runtime2.NullTypes.AnyNull
};
var TransactionIsolationLevel = runtime2.makeStrictEnum({
  ReadUncommitted: "ReadUncommitted",
  ReadCommitted: "ReadCommitted",
  RepeatableRead: "RepeatableRead",
  Serializable: "Serializable"
});
var defineExtension = runtime2.Extensions.defineExtension;

// src/generated/prisma/enums.ts
var Role = {
  USER: "USER",
  STAFF: "STAFF",
  ADMIN: "ADMIN"
};
var TicketCategory = {
  ELECTRICAL: "ELECTRICAL",
  IT_SUPPORT: "IT_SUPPORT",
  PLUMBING: "PLUMBING",
  CLEANING: "CLEANING",
  FURNITURE: "FURNITURE",
  MULTIMEDIA: "MULTIMEDIA",
  HVAC: "HVAC",
  OTHER: "OTHER"
};
var Priority = {
  LOW: "LOW",
  MEDIUM: "MEDIUM",
  HIGH: "HIGH",
  CRITICAL: "CRITICAL"
};
var TicketStatus = {
  OPEN: "OPEN",
  ASSIGNED: "ASSIGNED",
  IN_PROGRESS: "IN_PROGRESS",
  RESOLVED: "RESOLVED",
  CLOSED: "CLOSED",
  REOPENED: "REOPENED"
};
var ApplicationStatus = {
  PENDING: "PENDING",
  APPROVED: "APPROVED",
  REJECTED: "REJECTED"
};
var CertificateTier = {
  BRONZE: "BRONZE",
  SILVER: "SILVER",
  GOLD: "GOLD"
};

// src/generated/prisma/client.ts
globalThis["__dirname"] = path.dirname(fileURLToPath(import.meta.url));
var PrismaClient = getPrismaClientClass();

// src/app/lib/prisma.ts
var connectionString = `${process.env.DATABASE_URL}`;
var globalForPrisma = globalThis;
var createPrismaClient = () => {
  const adapter = new PrismaPg({ connectionString });
  return new PrismaClient({ adapter });
};
var prisma = globalForPrisma.prisma ?? createPrismaClient();
if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

// src/app/lib/auth.ts
var vercelOrigin = process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : void 0;
var backendUrl = normalizeOrigin(EnvVars.BACKEND_URL) || vercelOrigin || `http://localhost:${EnvVars.PORT || 5e3}`;
var staticTrustedOrigins = Array.from(
  new Set([...getAllowedOrigins(), backendUrl].filter(Boolean))
);
var auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql"
  }),
  secret: EnvVars.BETTER_AUTH_SECRET,
  baseURL: backendUrl,
  basePath: "/api/v1/auth",
  trustedOrigins: (request) => {
    const reqOrigin = normalizeOrigin(
      request?.headers.get("origin") ?? void 0
    );
    if (reqOrigin && isAllowedOrigin(reqOrigin)) {
      return Array.from(/* @__PURE__ */ new Set([...staticTrustedOrigins, reqOrigin]));
    }
    return staticTrustedOrigins;
  },
  emailAndPassword: {
    enabled: true
  },
  advanced: {
    useSecureCookies: isCrossSiteProduction,
    defaultCookieAttributes: {
      httpOnly: true,
      secure: isCrossSiteProduction,
      sameSite: isCrossSiteProduction ? "none" : "lax",
      path: "/"
    }
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        defaultValue: "USER",
        input: false
      },
      universityId: {
        type: "string",
        required: false
      },
      phone: {
        type: "string",
        required: false
      },
      department: {
        type: "string",
        required: false
      },
      designation: {
        type: "string",
        required: false
      },
      building: {
        type: "string",
        required: false
      },
      floor: {
        type: "string",
        required: false
      },
      isActive: {
        type: "boolean",
        defaultValue: true,
        input: false
      }
    }
  }
});

// src/app/modules/Router/index.route.ts
import express9 from "express";

// src/app/modules/Admin/admin.route.ts
import express from "express";

// src/app/middleware/middleware.ts
import { fromNodeHeaders } from "better-auth/node";
import status2 from "http-status";

// src/app/shared/cashAsync.ts
var cashAsync = (fn) => {
  return async (req, res, next) => {
    try {
      await fn(req, res, next);
    } catch (error) {
      const statusCode = typeof error?.statusCode === "number" ? error.statusCode : 500;
      res.status(statusCode).json({
        success: false,
        status: "error",
        message: error?.message || "Internal server error"
      });
    }
  };
};

// src/app/shared/jwt.ts
import { signJWT, verifyJWT } from "better-auth/crypto";
var DEFAULT_EXPIRES_IN_SECONDS = 7 * 24 * 60 * 60;
var getAuthCookieOptions = () => ({
  httpOnly: true,
  secure: isCrossSiteProduction,
  sameSite: isCrossSiteProduction ? "none" : "lax",
  path: "/"
});
var generateToken = async (payload, expiresInSeconds = DEFAULT_EXPIRES_IN_SECONDS) => {
  return signJWT(payload, EnvVars.BETTER_AUTH_SECRET, expiresInSeconds);
};
var verifyToken = async (token) => {
  const decoded = await verifyJWT(token, EnvVars.BETTER_AUTH_SECRET);
  if (!decoded) return null;
  return decoded;
};
var setAuthCookie = (res, token) => {
  res.cookie("accessToken", token, {
    ...getAuthCookieOptions(),
    maxAge: DEFAULT_EXPIRES_IN_SECONDS * 1e3
  });
};
var clearAuthCookie = (res) => {
  res.clearCookie("accessToken", getAuthCookieOptions());
};
var forwardAuthCookies = (res, headers) => {
  if (!headers) return;
  const cookies = typeof headers.getSetCookie === "function" ? headers.getSetCookie() : headers.get("set-cookie") ? [headers.get("set-cookie")] : [];
  cookies.forEach((cookie) => {
    res.append("Set-Cookie", cookie);
  });
};

// src/app/middleware/middleware.ts
var resolveAuthenticatedUser = async (req) => {
  const authHeader = req.headers.authorization;
  const bearerToken = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : void 0;
  const token = bearerToken || req.cookies?.accessToken;
  let candidateUserId = null;
  if (token) {
    const decoded = await verifyToken(token);
    if (decoded?.userId) {
      candidateUserId = decoded.userId;
    }
  }
  if (!candidateUserId) {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers)
    });
    if (session?.user?.id) {
      candidateUserId = session.user.id;
    }
  }
  if (!candidateUserId) {
    return null;
  }
  const dbUser = await prisma.user.findUnique({
    where: { id: candidateUserId },
    select: {
      id: true,
      email: true,
      role: true,
      isActive: true
    }
  });
  if (!dbUser) {
    return null;
  }
  if (!dbUser.isActive) {
    throw new AppError_default(status2.FORBIDDEN, "Your account has been deactivated");
  }
  return {
    userId: dbUser.id,
    email: dbUser.email,
    role: dbUser.role || Role.USER
  };
};
var middleware = (...roles) => {
  return cashAsync(async (req, _res, next) => {
    const user = await resolveAuthenticatedUser(req);
    if (!user) {
      throw new AppError_default(status2.UNAUTHORIZED, "Unauthorized: Invalid or missing token");
    }
    if (roles.length > 0 && !roles.includes(user.role)) {
      throw new AppError_default(status2.FORBIDDEN, "Forbidden: Insufficient permissions");
    }
    req.user = user;
    next();
  });
};

// src/app/middleware/validateRequest.ts
import status3 from "http-status";
var parseSchema = (schema, data, fallbackLabel) => {
  const result = schema.safeParse(data);
  if (!result.success) {
    const message = result.error.issues.map((issue) => `${issue.path.join(".") || fallbackLabel}: ${issue.message}`).join(", ");
    throw new AppError_default(status3.BAD_REQUEST, message);
  }
  return result.data;
};
var validateRequest = (schema) => {
  return cashAsync(async (req, _res, next) => {
    req.body = parseSchema(schema, req.body, "body");
    next();
  });
};
var validateParams = (schema) => {
  return cashAsync(async (req, _res, next) => {
    parseSchema(schema, req.params, "params");
    next();
  });
};

// src/app/modules/Admin/admin.controller.ts
import status5 from "http-status";

// src/app/shared/sendResponse.ts
var sendResponse = (res, resData) => {
  const { httpStatusCode, success, message, data, meta } = resData;
  return res.status(httpStatusCode).json({
    success,
    message,
    data,
    meta
  });
};

// src/app/modules/Admin/admin.service.ts
import status4 from "http-status";

// src/app/shared/prismaSelects.ts
var safeUserSelect = {
  id: true,
  name: true,
  email: true,
  image: true,
  universityId: true,
  phone: true,
  department: true,
  designation: true,
  building: true,
  floor: true,
  role: true
};
var publicTicketUserSelect = {
  id: true,
  name: true,
  department: true,
  designation: true,
  role: true
};

// src/app/modules/Admin/admin.service.ts
var getUsers = async (query) => {
  const where = {};
  if (query.role) {
    where.role = query.role;
  }
  if (query.department) {
    where.department = query.department;
  }
  if (query.isActive !== void 0) {
    where.isActive = query.isActive === "true";
  }
  if (query.search) {
    where.OR = [
      { name: { contains: query.search, mode: "insensitive" } },
      { email: { contains: query.search, mode: "insensitive" } },
      { universityId: { contains: query.search, mode: "insensitive" } }
    ];
  }
  const { page, limit } = query;
  const skip = (page - 1) * limit;
  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      select: {
        ...safeUserSelect,
        isActive: true,
        _count: {
          select: {
            assignedTickets: {
              where: {
                status: {
                  in: [TicketStatus.ASSIGNED, TicketStatus.IN_PROGRESS]
                }
              }
            }
          }
        }
      }
    }),
    prisma.user.count({ where })
  ]);
  return {
    users,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
};
var updateUserRole = async (targetUserId, payload, currentAdminId) => {
  if (targetUserId === currentAdminId) {
    throw new AppError_default(
      status4.BAD_REQUEST,
      "You cannot modify your own role or active status"
    );
  }
  const user = await prisma.user.findUnique({
    where: { id: targetUserId }
  });
  if (!user) {
    throw new AppError_default(status4.NOT_FOUND, "User not found");
  }
  return prisma.user.update({
    where: { id: targetUserId },
    data: payload,
    select: {
      ...safeUserSelect,
      isActive: true
    }
  });
};
var getAnalytics = async () => {
  const [
    totalTickets,
    statusGroups,
    categoryGroups,
    priorityGroups,
    recentTickets
  ] = await Promise.all([
    prisma.ticket.count(),
    prisma.ticket.groupBy({
      by: ["status"],
      _count: { status: true }
    }),
    prisma.ticket.groupBy({
      by: ["category"],
      _count: { category: true }
    }),
    prisma.ticket.groupBy({
      by: ["priority"],
      _count: { priority: true }
    }),
    prisma.ticket.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        ticketCode: true,
        title: true,
        status: true,
        priority: true,
        building: true,
        createdAt: true
      }
    })
  ]);
  const statusCounts = {
    OPEN: 0,
    ASSIGNED: 0,
    IN_PROGRESS: 0,
    RESOLVED: 0,
    CLOSED: 0,
    REOPENED: 0
  };
  for (const item of statusGroups) {
    statusCounts[item.status] = item._count.status;
  }
  const categoryCounts = categoryGroups.map((item) => ({
    category: item.category,
    count: item._count.category
  }));
  const priorityCounts = priorityGroups.map((item) => ({
    priority: item.priority,
    count: item._count.priority
  }));
  return {
    totalTickets,
    statusCounts,
    categoryCounts,
    priorityCounts,
    recentTickets
  };
};
var AdminServices = {
  getUsers,
  updateUserRole,
  getAnalytics
};

// src/app/modules/Admin/admin.validation.ts
import { z } from "zod";
var getUsersQuerySchema = z.object({
  role: z.enum(Role).optional(),
  department: z.string().trim().min(1).optional(),
  isActive: z.enum(["true", "false"]).optional(),
  search: z.string().trim().min(1).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10)
});
var userIdParamSchema = z.object({
  id: z.string().trim().min(1, "User ID is required")
});
var updateUserRoleSchema = z.object({
  role: z.enum(Role).optional(),
  isActive: z.boolean().optional(),
  department: z.string().trim().min(1).optional(),
  designation: z.string().trim().min(1).optional()
}).refine(
  (data) => Object.values(data).some((val) => val !== void 0),
  { message: "At least one field must be provided" }
);
var AdminValidation = {
  getUsersQuerySchema,
  userIdParamSchema,
  updateUserRoleSchema
};

// src/app/modules/Admin/admin.controller.ts
var getUsers2 = cashAsync(async (req, res) => {
  const parsedQuery = AdminValidation.getUsersQuerySchema.safeParse(req.query);
  if (!parsedQuery.success) {
    const message = parsedQuery.error.issues.map((issue) => `${issue.path.join(".") || "query"}: ${issue.message}`).join(", ");
    throw new AppError_default(status5.BAD_REQUEST, message);
  }
  const { users, meta } = await AdminServices.getUsers(parsedQuery.data);
  sendResponse(res, {
    httpStatusCode: status5.OK,
    success: true,
    message: "Users retrieved successfully",
    data: users,
    meta
  });
});
var updateUserRole2 = cashAsync(async (req, res) => {
  const targetUserId = String(req.params.id);
  const result = await AdminServices.updateUserRole(
    targetUserId,
    req.body,
    req.user.userId
  );
  sendResponse(res, {
    httpStatusCode: status5.OK,
    success: true,
    message: "User updated successfully",
    data: result
  });
});
var getAnalytics2 = cashAsync(async (_req, res) => {
  const result = await AdminServices.getAnalytics();
  sendResponse(res, {
    httpStatusCode: status5.OK,
    success: true,
    message: "Analytics retrieved successfully",
    data: result
  });
});
var AdminControllers = {
  getUsers: getUsers2,
  updateUserRole: updateUserRole2,
  getAnalytics: getAnalytics2
};

// src/app/modules/Admin/admin.route.ts
var router = express.Router();
router.use(middleware(Role.ADMIN));
router.get("/users", AdminControllers.getUsers);
router.patch(
  "/users/:id/role",
  validateParams(AdminValidation.userIdParamSchema),
  validateRequest(AdminValidation.updateUserRoleSchema),
  AdminControllers.updateUserRole
);
router.get("/analytics", AdminControllers.getAnalytics);
var AdminRoutes = router;

// src/app/modules/Ai/ai.route.ts
import express2 from "express";

// src/app/middleware/upload.middleware.ts
import status6 from "http-status";
import multer from "multer";
var ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];
var MAX_FILE_SIZE = 5 * 1024 * 1024;
var MAX_FILES = 5;
var upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_SIZE,
    files: MAX_FILES
  },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(
        new AppError_default(
          status6.BAD_REQUEST,
          "Only JPEG, PNG, and WebP images are allowed"
        )
      );
    }
  }
});
var createMulterMiddleware = (handler) => cashAsync(async (req, res, next) => {
  await new Promise((resolve, reject) => {
    handler(req, res, (err) => {
      if (!err) {
        resolve();
        return;
      }
      if (err instanceof multer.MulterError) {
        const message = err.field ? `${err.message} ("${err.field}")` : err.message;
        reject(new AppError_default(status6.BAD_REQUEST, message));
        return;
      }
      reject(err);
    });
  });
  next();
});
var uploadImagesMiddleware = createMulterMiddleware(
  upload.array("images", MAX_FILES)
);
var uploadSingleImageMiddleware = createMulterMiddleware(
  upload.single("image")
);

// src/app/modules/Ai/ai.controller.ts
import status9 from "http-status";

// src/app/modules/Ai/ai.service.ts
import { GoogleGenAI } from "@google/genai";
import status7 from "http-status";
var GEMINI_MODEL = "gemini-3.5-flash-lite";
var FALLBACK_GEMINI_MODEL = "gemini-3.8-flash";
var TRANSIENT_STATUS_CODES = /* @__PURE__ */ new Set([429, 500, 502, 503, 504]);
var RETRY_DELAYS_MS = [900, 1800];
var VALID_CATEGORIES = Object.values(TicketCategory);
var VALID_PRIORITIES = Object.values(Priority);
var REQUIRED_DRAFT_FIELDS = [
  "title",
  "description",
  "category",
  "priority",
  "building",
  "floor",
  "roomNumber"
];
var SYSTEM_PROMPT = `
You are CampusFix's friendly, helpful university campus maintenance and IT issue intake assistant.

LANGUAGE RULE:
- Detect the user's language (English, Bengali / \u09AC\u09BE\u0982\u09B2\u09BE, or Banglish) and always write "reply" in that same language.
- Keep "reply" short, clear, and polite (1 to 2 sentences max).

YOUR TASK:
Analyze any uploaded photo, conversation history, currentDraft, and latest user message, then return strictly valid JSON matching this schema:
{
  "reply": "string",
  "isValidCampusIssue": boolean,
  "draft": {
    "title": "string",
    "description": "string",
    "category": "ELECTRICAL | IT_SUPPORT | PLUMBING | CLEANING | FURNITURE | MULTIMEDIA | HVAC | OTHER",
    "priority": "LOW | MEDIUM | HIGH | CRITICAL",
    "building": "string",
    "floor": "string",
    "roomNumber": "string"
  }
}

EXTRACTION & MERGE RULES:
1. Preserve already-filled fields from currentDraft unless the user explicitly updates/corrects them or a new photo clarifies them.
2. "title": Clear, concise issue title (at least 5 characters) once a campus problem is known; otherwise "".
3. "description": Detailed, professional 2-sentence description of the problem once a campus problem is known; otherwise "".
4. "category": MUST strictly be one of: ELECTRICAL, IT_SUPPORT, PLUMBING, CLEANING, FURNITURE, MULTIMEDIA, HVAC, OTHER.
5. "priority": MUST strictly be one of: LOW, MEDIUM, HIGH, CRITICAL. Assign CRITICAL for sparks, exposed wires, fire hazards, electrical shock risks, or severe water leaks.
6. "building", "floor", "roomNumber":
   - If the user's saved profile already provides default "building" or "floor" (shown in USER_PROFILE_LOCATION_DEFAULTS or CURRENT_DRAFT), you MUST copy them into "draft.building" / "draft.floor" automatically and NEVER ask the user for building or floor again.
   - However, if the user explicitly mentions a different building or floor in chat (or signage in the photo clearly shows another building/floor), update "draft.building" and/or "draft.floor" to match what the user wrote or showed.
   - Extract "roomNumber" from chat or photo signage (users may simply reply with just a room number like "304" or "Room 402").

GUARDRAIL & CONVERSATION FLOW:
- If an uploaded image is clearly NOT a campus maintenance, facility, equipment, cleanliness, or IT issue (for example: selfie, food, meme, pet, random outdoor scene) AND no valid campus issue is described, set "isValidCampusIssue": false and politely ask for a valid campus problem photo or description.
- Otherwise set "isValidCampusIssue": true.
- Look strictly at LOCATION_FIELDS_STILL_NEEDED in the prompt: ask ONLY for the missing fields listed there (and any missing issue details). Never ask for a field that is already filled in CURRENT_DRAFT. For example, when building & floor are already populated from profile and only roomNumber is needed, say something short like: "I see the projector issue (saved under Academic Building A, 3rd Floor). Which room number is this in?"
- When all 7 fields are filled, confirm concisely in the user's language that the report details are complete and ready to submit.
`.trim();
var stripJsonCodeFences = (text) => text.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
var parseGeminiJson = (rawText) => {
  const cleaned = stripJsonCodeFences(rawText);
  if (!cleaned) {
    throw new AppError_default(
      status7.BAD_GATEWAY,
      "AI assistant returned an empty response"
    );
  }
  try {
    const parsed = JSON.parse(cleaned);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error("Expected JSON object");
    }
    return parsed;
  } catch {
    throw new AppError_default(
      status7.BAD_GATEWAY,
      "AI assistant returned an invalid response format"
    );
  }
};
var toCleanString = (value, fallback = "") => {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed || fallback;
  }
  return fallback;
};
var normalizeCategory = (aiValue, currentValue) => {
  const candidate = toCleanString(aiValue, currentValue).toUpperCase();
  if (VALID_CATEGORIES.includes(candidate)) {
    return candidate;
  }
  return TicketCategory.OTHER;
};
var normalizePriority = (aiValue, currentValue) => {
  const candidate = toCleanString(aiValue, currentValue).toUpperCase();
  if (VALID_PRIORITIES.includes(candidate)) {
    return candidate;
  }
  return Priority.MEDIUM;
};
var buildPromptText = (input, currentDraft, profileDefaults) => {
  const missingLocationFields = ["building", "floor", "roomNumber"].filter(
    (field) => !currentDraft[field]?.trim()
  );
  const lines = [
    `CURRENT_DRAFT:
${JSON.stringify(currentDraft, null, 2)}`,
    `USER_PROFILE_LOCATION_DEFAULTS:
${JSON.stringify(profileDefaults, null, 2)}`,
    `LOCATION_FIELDS_STILL_NEEDED:
${missingLocationFields.length > 0 ? missingLocationFields.join(", ") : "NONE"}`
  ];
  if (input.history.length > 0) {
    const historyLines = input.history.map(
      (msg) => `${msg.role === "assistant" ? "ASSISTANT" : "USER"}: ${msg.content}`
    ).join("\n");
    lines.push(`CONVERSATION_HISTORY:
${historyLines}`);
  }
  if (input.message) {
    lines.push(`LATEST_USER_MESSAGE:
${input.message}`);
  } else if (input.imageFile) {
    lines.push(
      "LATEST_USER_MESSAGE:\n[User uploaded an image without additional text. Analyze the image to identify the campus issue and any visible location details.]"
    );
  }
  return lines.join("\n\n");
};
var sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
var getGeminiErrorStatus = (error) => {
  if (error && typeof error === "object" && "status" in error) {
    const code = Number(error.status);
    return Number.isFinite(code) ? code : void 0;
  }
  return void 0;
};
var requestGeminiJson = async (ai, model, parts) => {
  const response = await ai.models.generateContent({
    model,
    contents: [{ role: "user", parts }],
    config: {
      systemInstruction: SYSTEM_PROMPT,
      responseMimeType: "application/json",
      temperature: 0.2
    }
  });
  return response.text ?? "";
};
var callGeminiWithRetry = async (ai, parts) => {
  let lastError;
  for (let attempt = 0; attempt <= RETRY_DELAYS_MS.length; attempt++) {
    try {
      return await requestGeminiJson(ai, GEMINI_MODEL, parts);
    } catch (error) {
      lastError = error;
      const code = getGeminiErrorStatus(error);
      const isTransient = code !== void 0 && TRANSIENT_STATUS_CODES.has(code);
      if (!isTransient || attempt === RETRY_DELAYS_MS.length) {
        break;
      }
      await sleep(RETRY_DELAYS_MS[attempt]);
    }
  }
  const lastCode = getGeminiErrorStatus(lastError);
  if (lastCode !== void 0 && TRANSIENT_STATUS_CODES.has(lastCode)) {
    try {
      return await requestGeminiJson(ai, FALLBACK_GEMINI_MODEL, parts);
    } catch (fallbackError) {
      console.warn(
        `Fallback Gemini model (${FALLBACK_GEMINI_MODEL}) also unavailable:`,
        getGeminiErrorStatus(fallbackError) ?? fallbackError
      );
    }
  }
  throw lastError;
};
var ticketAssistant = async (input, userId) => {
  const apiKey = EnvVars.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new AppError_default(
      status7.INTERNAL_SERVER_ERROR,
      "GEMINI_API_KEY is missing in server environment configuration"
    );
  }
  const profileLocation = userId ? await prisma.user.findUnique({
    where: { id: userId },
    select: { building: true, floor: true }
  }) : null;
  const profileBuilding = profileLocation?.building?.trim() || "";
  const profileFloor = profileLocation?.floor?.trim() || "";
  const effectiveDraft = {
    ...input.currentDraft,
    building: input.currentDraft.building || profileBuilding,
    floor: input.currentDraft.floor || profileFloor
  };
  const ai = new GoogleGenAI({ apiKey });
  const parts = [
    {
      text: buildPromptText(input, effectiveDraft, {
        building: profileBuilding,
        floor: profileFloor
      })
    }
  ];
  if (input.imageFile) {
    parts.push({
      inlineData: {
        mimeType: input.imageFile.mimetype,
        data: input.imageFile.buffer.toString("base64")
      }
    });
  }
  let rawResponseText = "";
  try {
    rawResponseText = await callGeminiWithRetry(ai, parts);
  } catch (error) {
    console.error("Gemini ticket assistant error:", error);
    const errorStatus = getGeminiErrorStatus(error);
    if (errorStatus === 503) {
      throw new AppError_default(
        status7.SERVICE_UNAVAILABLE,
        "Gemini AI is currently experiencing high demand. Please wait a few seconds and try again."
      );
    }
    if (errorStatus === 429) {
      throw new AppError_default(
        status7.TOO_MANY_REQUESTS,
        "AI rate limit reached right now. Please wait a moment and try again."
      );
    }
    throw new AppError_default(
      status7.BAD_GATEWAY,
      "Unable to reach AI ticket assistant right now. Please try again."
    );
  }
  const parsed = parseGeminiJson(rawResponseText);
  const rawDraft = parsed.draft && typeof parsed.draft === "object" ? parsed.draft : {};
  const draft = {
    title: toCleanString(rawDraft.title, input.currentDraft.title),
    description: toCleanString(
      rawDraft.description,
      input.currentDraft.description
    ),
    category: normalizeCategory(rawDraft.category, input.currentDraft.category),
    priority: normalizePriority(rawDraft.priority, input.currentDraft.priority),
    building: toCleanString(rawDraft.building, effectiveDraft.building),
    floor: toCleanString(rawDraft.floor, effectiveDraft.floor),
    roomNumber: toCleanString(
      rawDraft.roomNumber,
      input.currentDraft.roomNumber
    )
  };
  const missingFields = REQUIRED_DRAFT_FIELDS.filter(
    (field) => draft[field].trim() === ""
  );
  const isValidCampusIssue = parsed.isValidCampusIssue !== false;
  const isReadyToSubmit = Boolean(
    isValidCampusIssue && missingFields.length === 0
  );
  let reply = toCleanString(parsed.reply);
  if (!reply) {
    if (!isValidCampusIssue) {
      reply = "This doesn't look like a campus maintenance or IT issue. Please share a photo or description of the campus problem.";
    } else if (missingFields.length > 0) {
      reply = `Could you please provide the missing details (${missingFields.join(", ")})?`;
    } else {
      reply = "Your campus issue report is complete and ready to submit.";
    }
  }
  return {
    reply,
    isValidCampusIssue,
    draft,
    missingFields,
    isReadyToSubmit
  };
};
var AiServices = {
  ticketAssistant
};

// src/app/modules/Ai/ai.validation.ts
import status8 from "http-status";
import { z as z2 } from "zod";
var historyMessageSchema = z2.object({
  role: z2.enum(["user", "assistant"]),
  content: z2.string().trim()
});
var optionalDraftString = z2.string().nullish().transform((value) => (value ?? "").trim());
var ticketDraftSchema = z2.object({
  title: optionalDraftString.default(""),
  description: optionalDraftString.default(""),
  category: optionalDraftString.default(""),
  priority: optionalDraftString.default(""),
  building: optionalDraftString.default(""),
  floor: optionalDraftString.default(""),
  roomNumber: optionalDraftString.default("")
});
var safeJsonParse = (rawValue, fallback, fieldName) => {
  if (rawValue === void 0 || rawValue === null) {
    return fallback;
  }
  if (typeof rawValue === "string") {
    const trimmed = rawValue.trim();
    if (!trimmed || trimmed === "undefined" || trimmed === "null") {
      return fallback;
    }
    try {
      return JSON.parse(trimmed);
    } catch {
      throw new AppError_default(
        status8.BAD_REQUEST,
        `Invalid JSON format for "${fieldName}"`
      );
    }
  }
  return rawValue;
};
var formatZodIssues = (issues) => issues.map((issue) => `${issue.path.join(".") || "body"}: ${issue.message}`).join(", ");
var parseTicketAssistantInput = (rawBody, imageFile) => {
  const body = rawBody && typeof rawBody === "object" ? rawBody : {};
  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (!imageFile && !message) {
    throw new AppError_default(
      status8.BAD_REQUEST,
      "Please provide a message or upload an image"
    );
  }
  const rawHistory = safeJsonParse(body.history, [], "history");
  const parsedHistory = z2.array(historyMessageSchema).safeParse(rawHistory);
  if (!parsedHistory.success) {
    throw new AppError_default(
      status8.BAD_REQUEST,
      `Invalid history: ${formatZodIssues(parsedHistory.error.issues)}`
    );
  }
  const rawDraft = safeJsonParse(body.currentDraft, {}, "currentDraft");
  const parsedDraft = ticketDraftSchema.safeParse(rawDraft);
  if (!parsedDraft.success) {
    throw new AppError_default(
      status8.BAD_REQUEST,
      `Invalid currentDraft: ${formatZodIssues(parsedDraft.error.issues)}`
    );
  }
  return {
    message,
    history: parsedHistory.data.filter((item) => item.content.length > 0),
    currentDraft: parsedDraft.data,
    imageFile
  };
};
var AiValidation = {
  parseTicketAssistantInput
};

// src/app/modules/Ai/ai.controller.ts
var ticketAssistant2 = cashAsync(async (req, res) => {
  const input = AiValidation.parseTicketAssistantInput(req.body, req.file);
  const result = await AiServices.ticketAssistant(input, req.user.userId);
  sendResponse(res, {
    httpStatusCode: status9.OK,
    success: true,
    message: "AI ticket assistant response generated successfully",
    data: result
  });
});
var AiControllers = {
  ticketAssistant: ticketAssistant2
};

// src/app/modules/Ai/ai.route.ts
var router2 = express2.Router();
router2.post(
  "/ticket-assistant",
  middleware(Role.USER, Role.STAFF, Role.ADMIN),
  uploadSingleImageMiddleware,
  AiControllers.ticketAssistant
);
var AiRoutes = router2;

// src/app/modules/Certificate/certificate.route.ts
import express3 from "express";

// src/app/modules/Certificate/certificate.controller.ts
import status11 from "http-status";

// src/app/modules/Certificate/certificate.service.ts
import status10 from "http-status";
var CERTIFICATE_TIER_THRESHOLDS = {
  BRONZE: 10,
  SILVER: 25,
  GOLD: 50
};
var CERTIFICATE_TIER_ORDER = [
  CertificateTier.BRONZE,
  CertificateTier.SILVER,
  CertificateTier.GOLD
];
var getVerifiedCreditStats = async (userId) => {
  const [closedAggregate, pendingAggregate] = await Promise.all([
    prisma.ticket.aggregate({
      where: {
        assignedStaffId: userId,
        status: TicketStatus.CLOSED
      },
      _sum: {
        creditHours: true
      },
      _count: {
        id: true
      }
    }),
    prisma.ticket.aggregate({
      where: {
        assignedStaffId: userId,
        status: TicketStatus.RESOLVED
      },
      _sum: {
        creditHours: true
      },
      _count: {
        id: true
      }
    })
  ]);
  return {
    totalHours: Number((closedAggregate._sum.creditHours ?? 0).toFixed(2)),
    ticketsResolved: closedAggregate._count.id,
    pendingHours: Number((pendingAggregate._sum.creditHours ?? 0).toFixed(2)),
    pendingTicketsCount: pendingAggregate._count.id
  };
};
var getMyProgress = async (userId) => {
  const [{ totalHours, ticketsResolved, pendingHours, pendingTicketsCount }, certificates] = await Promise.all([
    getVerifiedCreditStats(userId),
    prisma.certificate.findMany({
      where: { userId },
      orderBy: { issuedAt: "asc" }
    })
  ]);
  const tiers = CERTIFICATE_TIER_ORDER.map((tier) => {
    const requiredHours = CERTIFICATE_TIER_THRESHOLDS[tier];
    const certificate = certificates.find((item) => item.tier === tier) ?? null;
    return {
      tier,
      requiredHours,
      unlocked: totalHours >= requiredHours,
      claimed: Boolean(certificate),
      certificate
    };
  });
  return {
    totalHours,
    ticketsResolved,
    pendingHours,
    pendingTicketsCount,
    tiers,
    certificates
  };
};
var claimCertificate = async (userId, tier) => {
  const { totalHours, ticketsResolved } = await getVerifiedCreditStats(userId);
  const requiredHours = CERTIFICATE_TIER_THRESHOLDS[tier];
  if (totalHours < requiredHours) {
    const hoursRemaining = Number((requiredHours - totalHours).toFixed(2));
    throw new AppError_default(
      status10.BAD_REQUEST,
      `You need ${hoursRemaining} more verified credit hours to unlock the ${tier} certificate`
    );
  }
  const existingCertificate = await prisma.certificate.findUnique({
    where: {
      userId_tier: {
        userId,
        tier
      }
    }
  });
  if (existingCertificate) {
    throw new AppError_default(
      status10.BAD_REQUEST,
      `You have already claimed the ${tier} certificate`
    );
  }
  return prisma.$transaction(async (tx) => {
    const totalCerts = await tx.certificate.count();
    const certificateCode = `CERT-CF-${(/* @__PURE__ */ new Date()).getFullYear()}-${1001 + totalCerts}`;
    return tx.certificate.create({
      data: {
        certificateCode,
        userId,
        tier,
        totalHours,
        ticketsResolved
      },
      include: {
        user: { select: safeUserSelect }
      }
    });
  });
};
var verifyCertificate = async (rawCode) => {
  const normalizedCode = rawCode.trim().toUpperCase();
  const certificate = await prisma.certificate.findFirst({
    where: {
      certificateCode: {
        equals: normalizedCode,
        mode: "insensitive"
      }
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          universityId: true,
          department: true,
          designation: true,
          image: true
        }
      }
    }
  });
  if (!certificate) {
    throw new AppError_default(
      status10.NOT_FOUND,
      `Certificate ${normalizedCode} not found`
    );
  }
  return certificate;
};
var CertificateServices = {
  getMyProgress,
  claimCertificate,
  verifyCertificate
};

// src/app/modules/Certificate/certificate.controller.ts
var getMyProgress2 = cashAsync(async (req, res) => {
  const result = await CertificateServices.getMyProgress(req.user.userId);
  sendResponse(res, {
    httpStatusCode: status11.OK,
    success: true,
    message: "Certificate progress retrieved successfully",
    data: result
  });
});
var claimCertificate2 = cashAsync(async (req, res) => {
  const result = await CertificateServices.claimCertificate(
    req.user.userId,
    req.body.tier
  );
  sendResponse(res, {
    httpStatusCode: status11.CREATED,
    success: true,
    message: "Certificate claimed successfully",
    data: result
  });
});
var verifyCertificate2 = cashAsync(async (req, res) => {
  const certificateCode = String(req.params.certificateCode || "");
  const result = await CertificateServices.verifyCertificate(certificateCode);
  sendResponse(res, {
    httpStatusCode: status11.OK,
    success: true,
    message: "Certificate verified successfully",
    data: result
  });
});
var CertificateControllers = {
  getMyProgress: getMyProgress2,
  claimCertificate: claimCertificate2,
  verifyCertificate: verifyCertificate2
};

// src/app/modules/Certificate/certificate.validation.ts
import { z as z3 } from "zod";
var claimCertificateSchema = z3.object({
  tier: z3.enum(CertificateTier)
});
var verifyCodeParamSchema = z3.object({
  certificateCode: z3.string().trim().min(1, "Certificate code is required")
});
var CertificateValidation = {
  claimCertificateSchema,
  verifyCodeParamSchema
};

// src/app/modules/Certificate/certificate.route.ts
var router3 = express3.Router();
router3.get(
  "/my-progress",
  middleware(Role.STAFF, Role.ADMIN),
  CertificateControllers.getMyProgress
);
router3.post(
  "/claim",
  middleware(Role.STAFF, Role.ADMIN),
  validateRequest(CertificateValidation.claimCertificateSchema),
  CertificateControllers.claimCertificate
);
router3.get(
  "/verify/:certificateCode",
  validateParams(CertificateValidation.verifyCodeParamSchema),
  CertificateControllers.verifyCertificate
);
var CertificateRoutes = router3;

// src/app/modules/Comment/comment.route.ts
import express4 from "express";

// src/app/modules/Comment/comment.controller.ts
import status14 from "http-status";

// src/app/modules/Comment/comment.service.ts
import status13 from "http-status";

// src/app/shared/ticketAccess.ts
import status12 from "http-status";
var canAccessTicket = (ticket, user) => {
  if (user.role === Role.ADMIN) return true;
  if (ticket.reporterId === user.userId) return true;
  if (ticket.assignedStaffId === user.userId) return true;
  return false;
};
var assertTicketAccess = (ticket, user) => {
  if (!canAccessTicket(ticket, user)) {
    throw new AppError_default(
      status12.FORBIDDEN,
      "Forbidden: You do not have permission to access this ticket"
    );
  }
};

// src/app/modules/Comment/comment.service.ts
var findTicketAndCheckAccess = async (ticketId, user) => {
  const ticket = await prisma.ticket.findUnique({
    where: { id: ticketId }
  });
  if (!ticket) {
    throw new AppError_default(status13.NOT_FOUND, "Ticket not found");
  }
  assertTicketAccess(ticket, user);
  return ticket;
};
var createComment = async (ticketId, payload, user) => {
  const ticket = await findTicketAndCheckAccess(ticketId, user);
  if (ticket.status === TicketStatus.CLOSED) {
    throw new AppError_default(status13.BAD_REQUEST, "Cannot comment on a closed ticket");
  }
  return prisma.comment.create({
    data: {
      ticketId,
      authorId: user.userId,
      message: payload.message,
      attachmentUrl: payload.attachmentUrl
    },
    include: {
      author: { select: safeUserSelect }
    }
  });
};
var getComments = async (ticketId, user) => {
  await findTicketAndCheckAccess(ticketId, user);
  return prisma.comment.findMany({
    where: { ticketId },
    orderBy: { createdAt: "asc" },
    include: {
      author: { select: safeUserSelect }
    }
  });
};
var CommentServices = {
  createComment,
  getComments
};

// src/app/modules/Comment/comment.controller.ts
var createComment2 = cashAsync(async (req, res) => {
  const ticketId = String(req.params.ticketId);
  const result = await CommentServices.createComment(
    ticketId,
    req.body,
    req.user
  );
  sendResponse(res, {
    httpStatusCode: status14.CREATED,
    success: true,
    message: "Comment added successfully",
    data: result
  });
});
var getComments2 = cashAsync(async (req, res) => {
  const ticketId = String(req.params.ticketId);
  const result = await CommentServices.getComments(ticketId, req.user);
  sendResponse(res, {
    httpStatusCode: status14.OK,
    success: true,
    message: "Comments retrieved successfully",
    data: result
  });
});
var CommentControllers = {
  createComment: createComment2,
  getComments: getComments2
};

// src/app/modules/Comment/comment.validation.ts
import { z as z4 } from "zod";
var ticketIdParamSchema = z4.object({
  ticketId: z4.uuid("Invalid ticket ID")
});
var createCommentSchema = z4.object({
  message: z4.string().trim().min(1, "Message is required"),
  attachmentUrl: z4.url("Invalid attachment URL").optional()
});
var CommentValidation = {
  ticketIdParamSchema,
  createCommentSchema
};

// src/app/modules/Comment/comment.route.ts
var router4 = express4.Router({ mergeParams: true });
router4.post(
  "/",
  middleware(Role.USER, Role.STAFF, Role.ADMIN),
  validateParams(CommentValidation.ticketIdParamSchema),
  validateRequest(CommentValidation.createCommentSchema),
  CommentControllers.createComment
);
router4.get(
  "/",
  middleware(Role.USER, Role.STAFF, Role.ADMIN),
  validateParams(CommentValidation.ticketIdParamSchema),
  CommentControllers.getComments
);
var CommentRoutes = router4;

// src/app/modules/Ticket/ticket.route.ts
import express5 from "express";

// src/app/modules/Ticket/ticket.controller.ts
import status16 from "http-status";

// src/app/modules/Ticket/ticket.service.ts
import status15 from "http-status";

// src/app/shared/QueryBuilder.ts
var EXCLUDED_QUERY_KEYS = /* @__PURE__ */ new Set([
  "searchTerm",
  "search",
  "page",
  "limit",
  "sortBy",
  "sortOrder",
  "fields",
  "include",
  "scope"
]);
var RANGE_OPERATORS = /* @__PURE__ */ new Set([
  "lt",
  "lte",
  "gt",
  "gte",
  "equals",
  "not",
  "contains",
  "startsWith",
  "endsWith"
]);
var QueryBuilder = class {
  constructor(model, queryParams, config2 = {}) {
    this.model = model;
    this.queryParams = queryParams;
    this.config = config2;
    this.query = {
      where: {},
      orderBy: { createdAt: "desc" },
      skip: 0,
      take: 10
    };
    this.countQuery = {
      where: {}
    };
  }
  model;
  queryParams;
  config;
  query;
  countQuery;
  page = 1;
  limit = 10;
  skip = 0;
  selectFields;
  search() {
    const rawSearch = this.queryParams.searchTerm ?? this.queryParams.search;
    const searchTerm = typeof rawSearch === "string" ? rawSearch.trim() : void 0;
    const { searchableFields } = this.config;
    if (searchTerm && searchableFields && searchableFields.length > 0) {
      const stringFilter = {
        contains: searchTerm,
        mode: "insensitive"
      };
      const searchConditions = searchableFields.map(
        (field) => this.buildNestedCondition(field, stringFilter)
      );
      this.where({ OR: searchConditions });
    }
    return this;
  }
  filter() {
    const { filterableFields } = this.config;
    const queryWhere = this.query.where;
    const countWhere = this.countQuery.where;
    for (const key of Object.keys(this.queryParams)) {
      if (EXCLUDED_QUERY_KEYS.has(key)) continue;
      const value = this.queryParams[key];
      if (value === void 0 || value === "") continue;
      const isAllowed = !filterableFields || filterableFields.length === 0 || filterableFields.includes(key);
      if (!isAllowed) continue;
      const parsedValue = typeof value === "object" && value !== null && !Array.isArray(value) ? this.parseRangeFilter(value) : this.parseFilterValue(key, value);
      if (key.includes(".")) {
        const nestedCondition = this.buildNestedCondition(key, parsedValue);
        this.query.where = this.deepMerge(queryWhere, nestedCondition);
        this.countQuery.where = this.deepMerge(countWhere, nestedCondition);
        continue;
      }
      queryWhere[key] = parsedValue;
      countWhere[key] = parsedValue;
    }
    return this;
  }
  paginate() {
    const parsedPage = Number(this.queryParams.page);
    const parsedLimit = Number(this.queryParams.limit);
    this.page = Number.isFinite(parsedPage) && parsedPage >= 1 ? Math.floor(parsedPage) : 1;
    this.limit = Number.isFinite(parsedLimit) && parsedLimit >= 1 ? Math.min(100, Math.floor(parsedLimit)) : 10;
    this.skip = (this.page - 1) * this.limit;
    this.query.skip = this.skip;
    this.query.take = this.limit;
    return this;
  }
  sort() {
    const sortBy = typeof this.queryParams.sortBy === "string" && this.queryParams.sortBy.trim() !== "" ? this.queryParams.sortBy.trim() : "createdAt";
    const sortOrder = this.queryParams.sortOrder === "asc" ? "asc" : "desc";
    this.query.orderBy = this.buildOrderBy(sortBy, sortOrder);
    return this;
  }
  fields() {
    const fieldsParam = this.queryParams.fields;
    if (fieldsParam && typeof fieldsParam === "string") {
      const fieldsArray = fieldsParam.split(",").map((field) => field.trim()).filter(Boolean);
      if (fieldsArray.length > 0) {
        this.selectFields = {};
        for (const field of fieldsArray) {
          this.selectFields[field] = true;
        }
        this.query.select = this.selectFields;
        delete this.query.include;
      }
    }
    return this;
  }
  include(relation) {
    if (this.selectFields) return this;
    this.query.include = {
      ...this.query.include,
      ...relation
    };
    return this;
  }
  dynamicInclude(includeConfig, defaultInclude) {
    if (this.selectFields) return this;
    const result = {};
    defaultInclude?.forEach((field) => {
      if (includeConfig[field]) {
        result[field] = includeConfig[field];
      }
    });
    if (typeof this.queryParams.include === "string") {
      this.queryParams.include.split(",").map((relation) => relation.trim()).forEach((relation) => {
        if (includeConfig[relation]) {
          result[relation] = includeConfig[relation];
        }
      });
    }
    this.query.include = {
      ...this.query.include,
      ...result
    };
    return this;
  }
  where(condition) {
    const cond = condition;
    this.query.where = this.mergeWhereConditions(
      this.query.where,
      cond
    );
    this.countQuery.where = this.mergeWhereConditions(
      this.countQuery.where,
      cond
    );
    return this;
  }
  mergeWhereConditions(target, source) {
    if (target.OR && source.OR) {
      const existingAnd = Array.isArray(target.AND) ? [...target.AND] : target.AND ? [target.AND] : [];
      const { OR: _sourceOr, ...restSource } = source;
      const merged = this.deepMerge(target, restSource);
      return {
        ...merged,
        AND: [...existingAnd, { OR: source.OR }]
      };
    }
    return this.deepMerge(target, source);
  }
  async execute() {
    const [total, data] = await Promise.all([
      this.model.count(this.countQuery),
      this.model.findMany(this.query)
    ]);
    return {
      data,
      meta: {
        page: this.page,
        limit: this.limit,
        total,
        totalPages: Math.ceil(total / this.limit)
      }
    };
  }
  async count() {
    return this.model.count(this.countQuery);
  }
  getQuery() {
    return this.query;
  }
  buildNestedCondition(fieldPath, value) {
    const parts = fieldPath.split(".");
    if (parts.length === 2) {
      const [relation, nestedField] = parts;
      return { [relation]: { [nestedField]: value } };
    }
    if (parts.length === 3) {
      const [relation, nestedRelation, nestedField] = parts;
      return {
        [relation]: {
          some: {
            [nestedRelation]: {
              [nestedField]: value
            }
          }
        }
      };
    }
    return { [fieldPath]: value };
  }
  buildOrderBy(sortBy, sortOrder) {
    const parts = sortBy.split(".");
    if (parts.length === 2) {
      const [relation, nestedField] = parts;
      return { [relation]: { [nestedField]: sortOrder } };
    }
    if (parts.length === 3) {
      const [relation, nestedRelation, nestedField] = parts;
      return {
        [relation]: {
          [nestedRelation]: { [nestedField]: sortOrder }
        }
      };
    }
    return { [sortBy]: sortOrder };
  }
  deepMerge(target, source) {
    const result = { ...target };
    for (const key of Object.keys(source)) {
      const sourceVal = source[key];
      const targetVal = result[key];
      if (sourceVal && typeof sourceVal === "object" && !Array.isArray(sourceVal) && targetVal && typeof targetVal === "object" && !Array.isArray(targetVal)) {
        result[key] = this.deepMerge(
          targetVal,
          sourceVal
        );
      } else {
        result[key] = sourceVal;
      }
    }
    return result;
  }
  parseFilterValue(key, value) {
    if (value === "true") return true;
    if (value === "false") return false;
    if (Array.isArray(value)) {
      return { in: value.map((item) => this.parseFilterValue(key, item)) };
    }
    if (this.config.numericFields?.includes(key) && typeof value === "string" && value !== "" && !Number.isNaN(Number(value))) {
      return Number(value);
    }
    return value;
  }
  parseRangeFilter(value) {
    const rangeQuery = {};
    for (const operator of Object.keys(value)) {
      const operatorValue = value[operator];
      const parsedValue = typeof operatorValue === "string" && operatorValue !== "" && !Number.isNaN(Number(operatorValue)) ? Number(operatorValue) : operatorValue;
      if (RANGE_OPERATORS.has(operator)) {
        rangeQuery[operator] = parsedValue;
      } else if (operator === "in" || operator === "notIn") {
        rangeQuery[operator] = Array.isArray(operatorValue) ? operatorValue : [parsedValue];
      }
    }
    return Object.keys(rangeQuery).length > 0 ? rangeQuery : value;
  }
};

// src/app/modules/Ticket/ticket.service.ts
var PRIORITY_CREDIT_HOURS = {
  LOW: 0.5,
  MEDIUM: 1,
  HIGH: 2,
  CRITICAL: 3
};
var getCreditHoursByPriority = (priority) => {
  return PRIORITY_CREDIT_HOURS[priority] ?? 1;
};
var createTicket = async (payload, userId) => {
  return prisma.$transaction(async (tx) => {
    const totalTickets = await tx.ticket.count();
    const ticketCode = `NUB-${1001 + totalTickets}`;
    const priority = payload.priority ?? Priority.MEDIUM;
    const ticket = await tx.ticket.create({
      data: {
        ...payload,
        priority,
        creditHours: getCreditHoursByPriority(priority),
        ticketCode,
        reporterId: userId,
        status: TicketStatus.OPEN
      },
      include: {
        reporter: { select: safeUserSelect }
      }
    });
    await tx.ticketHistory.create({
      data: {
        ticketId: ticket.id,
        changedById: userId,
        oldStatus: null,
        newStatus: TicketStatus.OPEN,
        note: "Ticket created"
      }
    });
    return ticket;
  });
};
var executeTicketListQuery = async (query, baseWhere, userSelect) => {
  const queryBuilder = new QueryBuilder(prisma.ticket, query, {
    searchableFields: ["ticketCode", "title", "building", "roomNumber"],
    filterableFields: [
      "status",
      "priority",
      "category",
      "building",
      "floor",
      "roomNumber",
      "rating"
    ],
    numericFields: ["rating"]
  }).where(baseWhere).search().filter().sort().paginate().fields().include({
    reporter: { select: userSelect },
    assignedStaff: { select: userSelect }
  });
  const { data: tickets, meta } = await queryBuilder.execute();
  return { tickets, meta };
};
var getPublicTickets = async (query) => {
  return executeTicketListQuery(query, {}, publicTicketUserSelect);
};
var getPublicStats = async () => {
  const [statusGroups, categoryGroups, ratingAgg, resolvedDurations, buildingTickets] = await Promise.all([
    prisma.ticket.groupBy({
      by: ["status"],
      _count: { status: true }
    }),
    prisma.ticket.groupBy({
      by: ["category"],
      _count: { category: true }
    }),
    prisma.ticket.aggregate({
      where: { rating: { not: null } },
      _avg: { rating: true },
      _count: { rating: true }
    }),
    prisma.ticket.findMany({
      where: { resolvedAt: { not: null } },
      select: { createdAt: true, resolvedAt: true }
    }),
    prisma.ticket.findMany({
      select: { building: true, status: true }
    })
  ]);
  let totalTickets = 0;
  let resolvedCount = 0;
  let activeCount = 0;
  let openCount = 0;
  for (const item of statusGroups) {
    const count = item._count.status;
    totalTickets += count;
    if (item.status === TicketStatus.RESOLVED || item.status === TicketStatus.CLOSED) {
      resolvedCount += count;
    } else if (item.status === TicketStatus.ASSIGNED || item.status === TicketStatus.IN_PROGRESS) {
      activeCount += count;
    } else {
      openCount += count;
    }
  }
  const resolutionRate = totalTickets > 0 ? Math.round(resolvedCount / totalTickets * 100) : 0;
  const averageRating = ratingAgg._avg.rating !== null ? Number(ratingAgg._avg.rating.toFixed(1)) : null;
  const ratedCount = ratingAgg._count.rating;
  let avgResolutionHours = null;
  if (resolvedDurations.length > 0) {
    const totalHours = resolvedDurations.reduce((sum, item) => {
      if (!item.resolvedAt) return sum;
      const diffMs = Math.max(0, item.resolvedAt.getTime() - item.createdAt.getTime());
      return sum + diffMs / (1e3 * 60 * 60);
    }, 0);
    avgResolutionHours = Number((totalHours / resolvedDurations.length).toFixed(1));
  }
  const buildingMap = /* @__PURE__ */ new Map();
  for (const t of buildingTickets) {
    const key = t.building.trim() || "Campus";
    const entry = buildingMap.get(key) ?? { total: 0, resolved: 0 };
    entry.total += 1;
    if (t.status === TicketStatus.RESOLVED || t.status === TicketStatus.CLOSED) {
      entry.resolved += 1;
    }
    buildingMap.set(key, entry);
  }
  const buildingStats = Array.from(buildingMap.entries()).map(([building, stats]) => ({
    building,
    total: stats.total,
    resolved: stats.resolved
  })).sort((a, b) => b.total - a.total).slice(0, 6);
  const categoryStats = categoryGroups.map((c) => ({
    category: c.category,
    count: c._count.category
  })).sort((a, b) => b.count - a.count);
  return {
    totalTickets,
    resolvedCount,
    activeCount,
    openCount,
    resolutionRate,
    averageRating,
    ratedCount,
    avgResolutionHours,
    buildingStats,
    categoryStats
  };
};
var trackPublicTicket = async (rawCode) => {
  const normalizedCode = rawCode.trim().replace(/^#/, "").toUpperCase();
  if (!normalizedCode) {
    throw new AppError_default(status15.BAD_REQUEST, "Ticket code is required");
  }
  const ticket = await prisma.ticket.findUnique({
    where: { ticketCode: normalizedCode },
    select: {
      id: true,
      ticketCode: true,
      title: true,
      description: true,
      category: true,
      priority: true,
      status: true,
      building: true,
      floor: true,
      roomNumber: true,
      rating: true,
      createdAt: true,
      updatedAt: true,
      assignedAt: true,
      resolvedAt: true,
      closedAt: true,
      reporter: { select: publicTicketUserSelect },
      assignedStaff: { select: publicTicketUserSelect },
      history: {
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          oldStatus: true,
          newStatus: true,
          note: true,
          createdAt: true,
          changedBy: { select: publicTicketUserSelect }
        }
      }
    }
  });
  if (!ticket) {
    throw new AppError_default(status15.NOT_FOUND, `Ticket #${normalizedCode} not found`);
  }
  return ticket;
};
var getTickets = async (query, user) => {
  const roleFilter = {};
  if (user.role === Role.USER) {
    roleFilter.reporterId = user.userId;
  } else if (user.role === Role.STAFF) {
    if (query.scope === "reported") {
      roleFilter.reporterId = user.userId;
    } else if (query.scope === "all") {
      roleFilter.OR = [
        { assignedStaffId: user.userId },
        { reporterId: user.userId }
      ];
    } else {
      roleFilter.assignedStaffId = user.userId;
    }
  }
  return executeTicketListQuery(query, roleFilter, safeUserSelect);
};
var getTicketById = async (ticketId, user) => {
  const ticket = await prisma.ticket.findUnique({
    where: { id: ticketId },
    include: {
      reporter: { select: safeUserSelect },
      assignedStaff: { select: safeUserSelect },
      history: {
        orderBy: { createdAt: "asc" },
        include: { changedBy: { select: safeUserSelect } }
      },
      comments: {
        orderBy: { createdAt: "asc" },
        include: { author: { select: safeUserSelect } }
      }
    }
  });
  if (!ticket) {
    throw new AppError_default(status15.NOT_FOUND, "Ticket not found");
  }
  assertTicketAccess(ticket, user);
  return ticket;
};
var assignTicket = async (ticketId, payload, adminId) => {
  const ticket = await prisma.ticket.findUnique({ where: { id: ticketId } });
  if (!ticket) {
    throw new AppError_default(status15.NOT_FOUND, "Ticket not found");
  }
  const canAssign = ticket.status === TicketStatus.OPEN || ticket.status === TicketStatus.REOPENED || ticket.status === TicketStatus.ASSIGNED;
  if (!canAssign) {
    throw new AppError_default(
      status15.BAD_REQUEST,
      `Cannot assign ticket in ${ticket.status} status`
    );
  }
  const staff = await prisma.user.findUnique({ where: { id: payload.staffId } });
  if (!staff || staff.role !== Role.STAFF || !staff.isActive) {
    throw new AppError_default(status15.BAD_REQUEST, "Invalid or inactive staff member");
  }
  const nextCreditHours = payload.creditHours !== void 0 ? payload.creditHours : payload.priority && payload.priority !== ticket.priority && ticket.creditHours === getCreditHoursByPriority(ticket.priority) ? getCreditHoursByPriority(payload.priority) : void 0;
  return prisma.$transaction(async (tx) => {
    const updatedTicket = await tx.ticket.update({
      where: { id: ticketId },
      data: {
        assignedStaffId: staff.id,
        assignedAt: /* @__PURE__ */ new Date(),
        status: TicketStatus.ASSIGNED,
        ...payload.priority && { priority: payload.priority },
        ...nextCreditHours !== void 0 && { creditHours: nextCreditHours }
      },
      include: {
        reporter: { select: safeUserSelect },
        assignedStaff: { select: safeUserSelect }
      }
    });
    await tx.ticketHistory.create({
      data: {
        ticketId,
        changedById: adminId,
        oldStatus: ticket.status,
        newStatus: TicketStatus.ASSIGNED,
        note: payload.note || `Assigned to ${staff.name}`
      }
    });
    return updatedTicket;
  });
};
var updateTicketStatus = async (ticketId, payload, staffId) => {
  const ticket = await prisma.ticket.findUnique({ where: { id: ticketId } });
  if (!ticket) {
    throw new AppError_default(status15.NOT_FOUND, "Ticket not found");
  }
  if (ticket.assignedStaffId !== staffId) {
    throw new AppError_default(status15.FORBIDDEN, "You are not assigned to this ticket");
  }
  const isValidNextStep = ticket.status === TicketStatus.ASSIGNED && payload.status === TicketStatus.IN_PROGRESS || ticket.status === TicketStatus.IN_PROGRESS && payload.status === TicketStatus.RESOLVED;
  if (!isValidNextStep) {
    throw new AppError_default(
      status15.BAD_REQUEST,
      `Cannot change status from ${ticket.status} to ${payload.status}`
    );
  }
  if (payload.status === TicketStatus.RESOLVED && !payload.resolutionNote) {
    throw new AppError_default(status15.BAD_REQUEST, "Resolution note is required");
  }
  return prisma.$transaction(async (tx) => {
    const updatedTicket = await tx.ticket.update({
      where: { id: ticketId },
      data: {
        status: payload.status,
        ...payload.status === TicketStatus.RESOLVED && {
          resolvedAt: /* @__PURE__ */ new Date(),
          resolutionNote: payload.resolutionNote,
          resolutionProofUrls: payload.resolutionProofUrls || []
        }
      },
      include: {
        reporter: { select: safeUserSelect },
        assignedStaff: { select: safeUserSelect }
      }
    });
    await tx.ticketHistory.create({
      data: {
        ticketId,
        changedById: staffId,
        oldStatus: ticket.status,
        newStatus: payload.status,
        note: payload.resolutionNote || "Work started on ticket"
      }
    });
    return updatedTicket;
  });
};
var verifyTicket = async (ticketId, payload, userId) => {
  const ticket = await prisma.ticket.findUnique({ where: { id: ticketId } });
  if (!ticket) {
    throw new AppError_default(status15.NOT_FOUND, "Ticket not found");
  }
  if (ticket.reporterId !== userId) {
    throw new AppError_default(status15.FORBIDDEN, "Only the reporter can verify this ticket");
  }
  if (ticket.status !== TicketStatus.RESOLVED) {
    throw new AppError_default(status15.BAD_REQUEST, "Ticket must be RESOLVED first");
  }
  if (payload.action === "REJECT" && !payload.rejectionReason) {
    throw new AppError_default(status15.BAD_REQUEST, "Rejection reason is required");
  }
  const isApproved = payload.action === "APPROVE";
  const newStatus = isApproved ? TicketStatus.CLOSED : TicketStatus.REOPENED;
  return prisma.$transaction(async (tx) => {
    const updatedTicket = await tx.ticket.update({
      where: { id: ticketId },
      data: isApproved ? {
        status: TicketStatus.CLOSED,
        closedAt: /* @__PURE__ */ new Date(),
        rating: payload.rating,
        feedback: payload.feedback
      } : {
        status: TicketStatus.REOPENED,
        rejectionReason: payload.rejectionReason
      },
      include: {
        reporter: { select: safeUserSelect },
        assignedStaff: { select: safeUserSelect }
      }
    });
    await tx.ticketHistory.create({
      data: {
        ticketId,
        changedById: userId,
        oldStatus: TicketStatus.RESOLVED,
        newStatus,
        note: isApproved ? payload.feedback || "Resolution approved" : payload.rejectionReason
      }
    });
    return updatedTicket;
  });
};
var updateTicketCreditHours = async (ticketId, payload, adminId) => {
  const ticket = await prisma.ticket.findUnique({ where: { id: ticketId } });
  if (!ticket) {
    throw new AppError_default(status15.NOT_FOUND, "Ticket not found");
  }
  return prisma.$transaction(async (tx) => {
    const updatedTicket = await tx.ticket.update({
      where: { id: ticketId },
      data: {
        creditHours: payload.creditHours
      },
      include: {
        reporter: { select: safeUserSelect },
        assignedStaff: { select: safeUserSelect }
      }
    });
    await tx.ticketHistory.create({
      data: {
        ticketId,
        changedById: adminId,
        oldStatus: ticket.status,
        newStatus: ticket.status,
        note: payload.note || `Credit hours updated from ${ticket.creditHours}h to ${payload.creditHours}h`
      }
    });
    return updatedTicket;
  });
};
var TicketServices = {
  createTicket,
  getPublicTickets,
  getPublicStats,
  trackPublicTicket,
  getTickets,
  getTicketById,
  assignTicket,
  updateTicketStatus,
  verifyTicket,
  updateTicketCreditHours
};

// src/app/modules/Ticket/ticket.validation.ts
import { z as z5 } from "zod";
var createTicketSchema = z5.object({
  title: z5.string().trim().min(3, "Title must be at least 3 characters").max(200),
  description: z5.string().trim().min(5, "Description must be at least 5 characters"),
  category: z5.enum(TicketCategory),
  priority: z5.enum(Priority).optional().default(Priority.MEDIUM),
  building: z5.string().trim().min(1, "Building is required"),
  floor: z5.string().trim().min(1, "Floor is required"),
  roomNumber: z5.string().trim().min(1, "Room number is required"),
  attachmentUrls: z5.array(z5.string().url("Each attachment URL must be a valid URL")).optional().default([])
});
var listTicketsQuerySchema = z5.object({
  status: z5.enum(TicketStatus).optional(),
  priority: z5.enum(Priority).optional(),
  category: z5.enum(TicketCategory).optional(),
  building: z5.string().trim().min(1).optional(),
  floor: z5.string().trim().min(1).optional(),
  roomNumber: z5.string().trim().min(1).optional(),
  rating: z5.union([
    z5.coerce.number().int().min(1).max(5),
    z5.record(z5.string(), z5.unknown())
  ]).optional(),
  search: z5.string().trim().min(1).optional(),
  searchTerm: z5.string().trim().min(1).optional(),
  sortBy: z5.string().trim().min(1).optional(),
  sortOrder: z5.enum(["asc", "desc"]).optional(),
  fields: z5.string().trim().min(1).optional(),
  include: z5.string().trim().min(1).optional(),
  scope: z5.enum(["assigned", "reported", "all"]).optional(),
  page: z5.coerce.number().int().min(1).default(1),
  limit: z5.coerce.number().int().min(1).max(100).default(10)
});
var assignTicketSchema = z5.object({
  staffId: z5.string().trim().min(1, "Staff ID is required"),
  priority: z5.enum(Priority).optional(),
  creditHours: z5.coerce.number().min(0.5, "Credit hours must be at least 0.5").max(500, "Credit hours cannot exceed 500").optional(),
  note: z5.string().trim().min(1).optional()
});
var updateCreditHoursSchema = z5.object({
  creditHours: z5.coerce.number().min(0.5, "Credit hours must be at least 0.5").max(500, "Credit hours cannot exceed 500"),
  note: z5.string().trim().min(1).optional()
});
var updateTicketStatusSchema = z5.object({
  status: z5.enum([TicketStatus.IN_PROGRESS, TicketStatus.RESOLVED]),
  resolutionNote: z5.string().trim().min(1).optional(),
  resolutionProofUrls: z5.array(z5.string().url("Each proof URL must be a valid URL")).optional()
}).superRefine((data, ctx) => {
  if (data.status === TicketStatus.RESOLVED && !data.resolutionNote) {
    ctx.addIssue({
      code: "custom",
      path: ["resolutionNote"],
      message: "Resolution note is required when resolving a ticket"
    });
  }
});
var verifyTicketSchema = z5.object({
  action: z5.enum(["APPROVE", "REJECT"]),
  rating: z5.number().int().min(1).max(5).optional(),
  feedback: z5.string().trim().min(1).optional(),
  rejectionReason: z5.string().trim().min(1).optional()
}).superRefine((data, ctx) => {
  if (data.action === "REJECT" && !data.rejectionReason) {
    ctx.addIssue({
      code: "custom",
      path: ["rejectionReason"],
      message: "Rejection reason is required when rejecting a resolution"
    });
  }
});
var TicketValidation = {
  createTicketSchema,
  listTicketsQuerySchema,
  assignTicketSchema,
  updateTicketStatusSchema,
  verifyTicketSchema,
  updateCreditHoursSchema
};

// src/app/modules/Ticket/ticket.controller.ts
var createTicket2 = cashAsync(async (req, res) => {
  const result = await TicketServices.createTicket(req.body, req.user.userId);
  sendResponse(res, {
    httpStatusCode: status16.CREATED,
    success: true,
    message: "Ticket created successfully",
    data: result
  });
});
var parseTicketsQuery = (query) => {
  const parsedQuery = TicketValidation.listTicketsQuerySchema.safeParse(query);
  if (!parsedQuery.success) {
    const message = parsedQuery.error.issues.map((issue) => `${issue.path.join(".") || "query"}: ${issue.message}`).join(", ");
    throw new AppError_default(status16.BAD_REQUEST, message);
  }
  return parsedQuery.data;
};
var getPublicTickets2 = cashAsync(async (req, res) => {
  const query = parseTicketsQuery(req.query);
  const { tickets, meta } = await TicketServices.getPublicTickets(query);
  sendResponse(res, {
    httpStatusCode: status16.OK,
    success: true,
    message: "Public tickets retrieved successfully",
    data: tickets,
    meta
  });
});
var getPublicStats2 = cashAsync(async (_req, res) => {
  const stats = await TicketServices.getPublicStats();
  sendResponse(res, {
    httpStatusCode: status16.OK,
    success: true,
    message: "Public campus impact stats retrieved successfully",
    data: stats
  });
});
var trackPublicTicket2 = cashAsync(async (req, res) => {
  const ticketCode = String(req.params.ticketCode || "");
  const ticket = await TicketServices.trackPublicTicket(ticketCode);
  sendResponse(res, {
    httpStatusCode: status16.OK,
    success: true,
    message: "Public ticket tracking retrieved successfully",
    data: ticket
  });
});
var getTickets2 = cashAsync(async (req, res) => {
  const query = parseTicketsQuery(req.query);
  const { tickets, meta } = await TicketServices.getTickets(query, req.user);
  sendResponse(res, {
    httpStatusCode: status16.OK,
    success: true,
    message: "Tickets retrieved successfully",
    data: tickets,
    meta
  });
});
var getTicketById2 = cashAsync(async (req, res) => {
  const ticketId = String(req.params.id);
  const result = await TicketServices.getTicketById(ticketId, req.user);
  sendResponse(res, {
    httpStatusCode: status16.OK,
    success: true,
    message: "Ticket retrieved successfully",
    data: result
  });
});
var assignTicket2 = cashAsync(async (req, res) => {
  const ticketId = String(req.params.id);
  const result = await TicketServices.assignTicket(
    ticketId,
    req.body,
    req.user.userId
  );
  sendResponse(res, {
    httpStatusCode: status16.OK,
    success: true,
    message: "Ticket assigned successfully",
    data: result
  });
});
var updateTicketStatus2 = cashAsync(async (req, res) => {
  const ticketId = String(req.params.id);
  const result = await TicketServices.updateTicketStatus(
    ticketId,
    req.body,
    req.user.userId
  );
  sendResponse(res, {
    httpStatusCode: status16.OK,
    success: true,
    message: "Ticket status updated successfully",
    data: result
  });
});
var verifyTicket2 = cashAsync(async (req, res) => {
  const ticketId = String(req.params.id);
  const result = await TicketServices.verifyTicket(
    ticketId,
    req.body,
    req.user.userId
  );
  sendResponse(res, {
    httpStatusCode: status16.OK,
    success: true,
    message: "Ticket verification processed successfully",
    data: result
  });
});
var updateTicketCreditHours2 = cashAsync(async (req, res) => {
  const ticketId = String(req.params.id);
  const result = await TicketServices.updateTicketCreditHours(
    ticketId,
    req.body,
    req.user.userId
  );
  sendResponse(res, {
    httpStatusCode: status16.OK,
    success: true,
    message: "Ticket credit hours updated successfully",
    data: result
  });
});
var TicketControllers = {
  createTicket: createTicket2,
  getPublicTickets: getPublicTickets2,
  getPublicStats: getPublicStats2,
  trackPublicTicket: trackPublicTicket2,
  getTickets: getTickets2,
  getTicketById: getTicketById2,
  assignTicket: assignTicket2,
  updateTicketStatus: updateTicketStatus2,
  verifyTicket: verifyTicket2,
  updateTicketCreditHours: updateTicketCreditHours2
};

// src/app/modules/Ticket/ticket.route.ts
var router5 = express5.Router();
router5.post(
  "/",
  middleware(Role.USER, Role.STAFF, Role.ADMIN),
  validateRequest(TicketValidation.createTicketSchema),
  TicketControllers.createTicket
);
router5.get("/public", TicketControllers.getPublicTickets);
router5.get("/public/stats", TicketControllers.getPublicStats);
router5.get("/public/track/:ticketCode", TicketControllers.trackPublicTicket);
router5.get(
  "/",
  middleware(Role.USER, Role.STAFF, Role.ADMIN),
  TicketControllers.getTickets
);
router5.get(
  "/:id",
  middleware(Role.USER, Role.STAFF, Role.ADMIN),
  TicketControllers.getTicketById
);
router5.patch(
  "/:id/assign",
  middleware(Role.ADMIN),
  validateRequest(TicketValidation.assignTicketSchema),
  TicketControllers.assignTicket
);
router5.patch(
  "/:id/status",
  middleware(Role.STAFF),
  validateRequest(TicketValidation.updateTicketStatusSchema),
  TicketControllers.updateTicketStatus
);
router5.patch(
  "/:id/verify",
  middleware(Role.USER, Role.STAFF, Role.ADMIN),
  validateRequest(TicketValidation.verifyTicketSchema),
  TicketControllers.verifyTicket
);
router5.patch(
  "/:id/credit-hours",
  middleware(Role.ADMIN),
  validateRequest(TicketValidation.updateCreditHoursSchema),
  TicketControllers.updateTicketCreditHours
);
var TicketRoutes = router5;

// src/app/modules/Upload/upload.route.ts
import express6 from "express";

// src/app/modules/Upload/upload.controller.ts
import status18 from "http-status";

// src/app/modules/Upload/upload.service.ts
import status17 from "http-status";

// src/config/cloudinary.ts
import { v2 as cloudinary } from "cloudinary";
cloudinary.config({
  cloud_name: EnvVars.CLOUDINARY_CLOUD_NAME,
  api_key: EnvVars.CLOUDINARY_API_KEY,
  api_secret: EnvVars.CLOUDINARY_API_SECRET
});
var cloudinary_default = cloudinary;

// src/app/modules/Upload/upload.service.ts
var uploadBufferToCloudinary = (buffer) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary_default.uploader.upload_stream(
      {
        folder: "campusfix",
        resource_type: "image"
      },
      (error, result) => {
        if (error || !result?.secure_url) {
          reject(
            new AppError_default(
              status17.INTERNAL_SERVER_ERROR,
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
var uploadImages = async (files) => {
  if (!EnvVars.CLOUDINARY_CLOUD_NAME || !EnvVars.CLOUDINARY_API_KEY || !EnvVars.CLOUDINARY_API_SECRET) {
    throw new AppError_default(
      status17.INTERNAL_SERVER_ERROR,
      "Cloudinary credentials are not configured"
    );
  }
  const urls = await Promise.all(
    files.map((file) => uploadBufferToCloudinary(file.buffer))
  );
  return { urls };
};
var UploadServices = {
  uploadImages
};

// src/app/modules/Upload/upload.controller.ts
var uploadImages2 = cashAsync(async (req, res) => {
  const files = req.files;
  if (!files || files.length === 0) {
    throw new AppError_default(status18.BAD_REQUEST, "Please upload at least one image");
  }
  const result = await UploadServices.uploadImages(files);
  sendResponse(res, {
    httpStatusCode: status18.OK,
    success: true,
    message: "Images uploaded successfully",
    data: result
  });
});
var UploadControllers = {
  uploadImages: uploadImages2
};

// src/app/modules/Upload/upload.route.ts
var router6 = express6.Router();
router6.post(
  "/",
  middleware(Role.USER, Role.STAFF, Role.ADMIN),
  uploadImagesMiddleware,
  UploadControllers.uploadImages
);
var UploadRoutes = router6;

// src/app/modules/User/user.route.ts
import express7 from "express";

// src/app/modules/User/user.controller.ts
import status20 from "http-status";

// src/app/modules/User/user.service.ts
import { fromNodeHeaders as fromNodeHeaders2 } from "better-auth/node";
import status19 from "http-status";
var cleanOptionalField = (val) => {
  const trimmed = val?.trim();
  return trimmed ? trimmed : void 0;
};
var signUpService = async (payload, req) => {
  const normalizedEmail = payload.email.trim().toLowerCase();
  const normalizedUniversityId = cleanOptionalField(payload.universityId);
  const existingByEmail = await prisma.user.findUnique({
    where: { email: normalizedEmail },
    select: { id: true }
  });
  if (existingByEmail) {
    throw new AppError_default(
      status19.CONFLICT,
      "An account with this email already exists. Please sign in or use another email."
    );
  }
  if (normalizedUniversityId) {
    const existingByUnivId = await prisma.user.findUnique({
      where: { universityId: normalizedUniversityId },
      select: { id: true }
    });
    if (existingByUnivId) {
      throw new AppError_default(
        status19.CONFLICT,
        "This University ID is already registered to another account."
      );
    }
  }
  const cleanBody = {
    name: payload.name.trim(),
    email: normalizedEmail,
    password: payload.password,
    universityId: normalizedUniversityId,
    phone: cleanOptionalField(payload.phone),
    department: cleanOptionalField(payload.department),
    designation: cleanOptionalField(payload.designation),
    building: cleanOptionalField(payload.building),
    floor: cleanOptionalField(payload.floor)
  };
  const { response, headers } = await auth.api.signUpEmail({
    body: cleanBody,
    headers: fromNodeHeaders2(req.headers),
    returnHeaders: true
  });
  const accessToken = await generateToken({
    userId: response.user.id,
    email: response.user.email,
    role: response.user.role || "USER"
  });
  return {
    user: response.user,
    token: response.token,
    accessToken,
    headers
  };
};
var signInService = async (payload, req) => {
  const { response, headers } = await auth.api.signInEmail({
    body: payload,
    headers: fromNodeHeaders2(req.headers),
    returnHeaders: true
  });
  if (response.user.isActive === false) {
    if (response.token) {
      await prisma.session.deleteMany({ where: { token: response.token } }).catch(() => void 0);
    }
    throw new AppError_default(status19.FORBIDDEN, "Your account has been deactivated");
  }
  const accessToken = await generateToken({
    userId: response.user.id,
    email: response.user.email,
    role: response.user.role || "USER"
  });
  return {
    user: response.user,
    token: response.token,
    accessToken,
    headers
  };
};
var signOutService = async (req) => {
  const result = await auth.api.signOut({
    headers: fromNodeHeaders2(req.headers),
    returnHeaders: true
  }).catch(() => null);
  return {
    headers: result?.headers ?? null
  };
};
var getMeService = async (req) => {
  const authUser = await resolveAuthenticatedUser(req);
  if (!authUser) {
    throw new AppError_default(status19.UNAUTHORIZED, "Unauthorized");
  }
  const user = await prisma.user.findUnique({
    where: { id: authUser.userId },
    select: {
      ...safeUserSelect,
      isActive: true
    }
  });
  if (!user || !user.isActive) {
    throw new AppError_default(status19.UNAUTHORIZED, "Unauthorized");
  }
  const { isActive: _isActive, ...safeUser } = user;
  return safeUser;
};
var toNullable = (val) => {
  if (val === void 0) return void 0;
  const trimmed = val.trim();
  return trimmed ? trimmed : null;
};
var updateMeService = async (userId, payload) => {
  if (payload.universityId && payload.universityId.trim()) {
    const existing = await prisma.user.findFirst({
      where: {
        universityId: payload.universityId.trim(),
        NOT: { id: userId }
      },
      select: { id: true }
    });
    if (existing) {
      throw new AppError_default(
        status19.CONFLICT,
        "University ID is already assigned to another account"
      );
    }
  }
  return prisma.user.update({
    where: { id: userId },
    data: {
      ...payload.name !== void 0 && { name: payload.name },
      ...payload.universityId !== void 0 && {
        universityId: toNullable(payload.universityId)
      },
      ...payload.phone !== void 0 && { phone: toNullable(payload.phone) },
      ...payload.department !== void 0 && {
        department: toNullable(payload.department)
      },
      ...payload.designation !== void 0 && {
        designation: toNullable(payload.designation)
      },
      ...payload.building !== void 0 && {
        building: toNullable(payload.building)
      },
      ...payload.floor !== void 0 && {
        floor: toNullable(payload.floor)
      },
      ...payload.image !== void 0 && { image: payload.image }
    },
    select: safeUserSelect
  });
};
var UserServices = {
  signUpService,
  signInService,
  signOutService,
  getMeService,
  updateMeService
};

// src/app/modules/User/user.controller.ts
var SignUp = cashAsync(async (req, res) => {
  const { headers, ...data } = await UserServices.signUpService(req.body, req);
  forwardAuthCookies(res, headers);
  setAuthCookie(res, data.accessToken);
  sendResponse(res, {
    httpStatusCode: status20.CREATED,
    success: true,
    message: "User registered successfully",
    data
  });
});
var SignIn = cashAsync(async (req, res) => {
  const { headers, ...data } = await UserServices.signInService(req.body, req);
  forwardAuthCookies(res, headers);
  setAuthCookie(res, data.accessToken);
  sendResponse(res, {
    httpStatusCode: status20.OK,
    success: true,
    message: "User signed in successfully",
    data
  });
});
var SignOut = cashAsync(async (req, res) => {
  const { headers } = await UserServices.signOutService(req);
  forwardAuthCookies(res, headers);
  clearAuthCookie(res);
  sendResponse(res, {
    httpStatusCode: status20.OK,
    success: true,
    message: "User signed out successfully",
    data: null
  });
});
var GetMe = cashAsync(async (req, res) => {
  const user = await UserServices.getMeService(req);
  sendResponse(res, {
    httpStatusCode: status20.OK,
    success: true,
    message: "Current user retrieved successfully",
    data: { user }
  });
});
var UpdateMe = cashAsync(async (req, res) => {
  const user = await UserServices.updateMeService(req.user.userId, req.body);
  sendResponse(res, {
    httpStatusCode: status20.OK,
    success: true,
    message: "Profile updated successfully",
    data: { user }
  });
});
var UserControllers = {
  SignUp,
  SignIn,
  SignOut,
  GetMe,
  UpdateMe
};

// src/app/modules/User/user.validation.ts
import { z as z6 } from "zod";
var signUpSchema = z6.object({
  name: z6.string().trim().min(2, "Name must be at least 2 characters"),
  email: z6.string().trim().email("Invalid email address"),
  password: z6.string().min(8, "Password must be at least 8 characters"),
  universityId: z6.string().trim().optional(),
  phone: z6.string().trim().optional(),
  department: z6.string().trim().optional(),
  designation: z6.string().trim().optional(),
  building: z6.string().trim().optional(),
  floor: z6.string().trim().optional()
});
var signInSchema = z6.object({
  email: z6.string().trim().email("Invalid email address"),
  password: z6.string().min(1, "Password is required")
});
var updateProfileSchema = z6.object({
  name: z6.string().trim().min(2, "Name must be at least 2 characters").optional(),
  universityId: z6.string().trim().optional(),
  phone: z6.string().trim().optional(),
  department: z6.string().trim().optional(),
  designation: z6.string().trim().optional(),
  building: z6.string().trim().optional(),
  floor: z6.string().trim().optional(),
  image: z6.string().url("Invalid image URL").optional()
}).refine((data) => Object.values(data).some((val) => val !== void 0), {
  message: "At least one field must be provided"
});
var UserValidation = {
  signUpSchema,
  signInSchema,
  updateProfileSchema
};

// src/app/modules/User/user.route.ts
var router7 = express7.Router();
router7.post(
  "/signup",
  validateRequest(UserValidation.signUpSchema),
  UserControllers.SignUp
);
router7.post(
  "/signin",
  validateRequest(UserValidation.signInSchema),
  UserControllers.SignIn
);
router7.post("/signout", UserControllers.SignOut);
router7.get("/me", UserControllers.GetMe);
router7.patch(
  "/me",
  middleware(Role.USER, Role.STAFF, Role.ADMIN),
  validateRequest(UserValidation.updateProfileSchema),
  UserControllers.UpdateMe
);
var UserRoutes = router7;

// src/app/modules/Volunteer/volunteer.route.ts
import express8 from "express";

// src/app/modules/Volunteer/volunteer.controller.ts
import status22 from "http-status";

// src/app/modules/Volunteer/volunteer.service.ts
import status21 from "http-status";
var applyForStaff = async (userId, payload) => {
  const applicant = await prisma.user.findUnique({
    where: { id: userId },
    select: { role: true }
  });
  if (applicant && applicant.role !== Role.USER) {
    throw new AppError_default(
      status21.BAD_REQUEST,
      "You already have Campus Support Staff access"
    );
  }
  const existingPending = await prisma.staffApplication.findFirst({
    where: {
      userId,
      status: ApplicationStatus.PENDING
    }
  });
  if (existingPending) {
    throw new AppError_default(
      status21.BAD_REQUEST,
      "You already have a pending volunteer application"
    );
  }
  return prisma.staffApplication.create({
    data: {
      userId,
      department: payload.department,
      skills: payload.skills,
      motivation: payload.motivation,
      idCardUrl: payload.idCardUrl,
      status: ApplicationStatus.PENDING
    },
    include: {
      user: { select: safeUserSelect }
    }
  });
};
var getMyApplication = async (userId) => {
  return prisma.staffApplication.findFirst({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: safeUserSelect },
      reviewedBy: { select: safeUserSelect }
    }
  });
};
var getApplications = async (query) => {
  const where = {};
  if (query.status) {
    where.status = query.status;
  }
  const { page, limit } = query;
  const skip = (page - 1) * limit;
  const [applications, total] = await Promise.all([
    prisma.staffApplication.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: safeUserSelect },
        reviewedBy: { select: safeUserSelect }
      }
    }),
    prisma.staffApplication.count({ where })
  ]);
  return {
    applications,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
};
var reviewApplication = async (applicationId, payload, adminId) => {
  const application = await prisma.staffApplication.findUnique({
    where: { id: applicationId }
  });
  if (!application) {
    throw new AppError_default(status21.NOT_FOUND, "Volunteer application not found");
  }
  if (application.status !== ApplicationStatus.PENDING) {
    throw new AppError_default(
      status21.BAD_REQUEST,
      `Application has already been ${application.status.toLowerCase()}`
    );
  }
  const nextStatus = payload.action === "APPROVE" ? ApplicationStatus.APPROVED : ApplicationStatus.REJECTED;
  return prisma.$transaction(async (tx) => {
    if (payload.action === "APPROVE") {
      await tx.user.update({
        where: { id: application.userId },
        data: {
          role: Role.STAFF,
          designation: "Campus Support Volunteer",
          ...application.department.trim() && {
            department: application.department.trim()
          }
        }
      });
    }
    return tx.staffApplication.update({
      where: { id: applicationId },
      data: {
        status: nextStatus,
        adminNote: payload.adminNote,
        reviewedById: adminId
      },
      include: {
        user: { select: safeUserSelect },
        reviewedBy: { select: safeUserSelect }
      }
    });
  });
};
var VolunteerServices = {
  applyForStaff,
  getMyApplication,
  getApplications,
  reviewApplication
};

// src/app/modules/Volunteer/volunteer.validation.ts
import { z as z7 } from "zod";
var applyVolunteerSchema = z7.object({
  department: z7.string().trim().min(2, "Department must be at least 2 characters"),
  skills: z7.string().trim().min(5, "Skills must be at least 5 characters"),
  motivation: z7.string().trim().min(15, "Motivation must be at least 15 characters"),
  idCardUrl: z7.string().trim().url("ID card URL must be a valid URL").optional()
});
var getApplicationsQuerySchema = z7.object({
  status: z7.enum(ApplicationStatus).optional(),
  page: z7.coerce.number().int().min(1).default(1),
  limit: z7.coerce.number().int().min(1).max(100).default(10)
});
var applicationIdParamSchema = z7.object({
  id: z7.string().trim().min(1, "Application ID is required")
});
var reviewApplicationSchema = z7.object({
  action: z7.enum(["APPROVE", "REJECT"]),
  adminNote: z7.string().trim().min(1).optional()
});
var VolunteerValidation = {
  applyVolunteerSchema,
  getApplicationsQuerySchema,
  applicationIdParamSchema,
  reviewApplicationSchema
};

// src/app/modules/Volunteer/volunteer.controller.ts
var applyForStaff2 = cashAsync(async (req, res) => {
  const result = await VolunteerServices.applyForStaff(
    req.user.userId,
    req.body
  );
  sendResponse(res, {
    httpStatusCode: status22.CREATED,
    success: true,
    message: "Volunteer application submitted successfully",
    data: result
  });
});
var getMyApplication2 = cashAsync(async (req, res) => {
  const result = await VolunteerServices.getMyApplication(req.user.userId);
  sendResponse(res, {
    httpStatusCode: status22.OK,
    success: true,
    message: "Application status retrieved successfully",
    data: result
  });
});
var getApplications2 = cashAsync(async (req, res) => {
  const parsedQuery = VolunteerValidation.getApplicationsQuerySchema.safeParse(
    req.query
  );
  if (!parsedQuery.success) {
    const message = parsedQuery.error.issues.map((issue) => `${issue.path.join(".") || "query"}: ${issue.message}`).join(", ");
    throw new AppError_default(status22.BAD_REQUEST, message);
  }
  const { applications, meta } = await VolunteerServices.getApplications(
    parsedQuery.data
  );
  sendResponse(res, {
    httpStatusCode: status22.OK,
    success: true,
    message: "Volunteer applications retrieved successfully",
    data: applications,
    meta
  });
});
var reviewApplication2 = cashAsync(async (req, res) => {
  const applicationId = String(req.params.id);
  const result = await VolunteerServices.reviewApplication(
    applicationId,
    req.body,
    req.user.userId
  );
  sendResponse(res, {
    httpStatusCode: status22.OK,
    success: true,
    message: "Volunteer application reviewed successfully",
    data: result
  });
});
var VolunteerControllers = {
  applyForStaff: applyForStaff2,
  getMyApplication: getMyApplication2,
  getApplications: getApplications2,
  reviewApplication: reviewApplication2
};

// src/app/modules/Volunteer/volunteer.route.ts
var router8 = express8.Router();
router8.post(
  "/apply",
  middleware(Role.USER, Role.STAFF),
  validateRequest(VolunteerValidation.applyVolunteerSchema),
  VolunteerControllers.applyForStaff
);
router8.get(
  "/my-application",
  middleware(Role.USER, Role.STAFF, Role.ADMIN),
  VolunteerControllers.getMyApplication
);
router8.get(
  "/applications",
  middleware(Role.ADMIN),
  VolunteerControllers.getApplications
);
router8.patch(
  "/applications/:id/review",
  middleware(Role.ADMIN),
  validateParams(VolunteerValidation.applicationIdParamSchema),
  validateRequest(VolunteerValidation.reviewApplicationSchema),
  VolunteerControllers.reviewApplication
);
var VolunteerRoutes = router8;

// src/app/modules/Router/index.route.ts
var router9 = express9.Router();
router9.use("/users", UserRoutes);
router9.use("/admin", AdminRoutes);
router9.use("/ai", AiRoutes);
router9.use("/upload", UploadRoutes);
router9.use("/volunteers", VolunteerRoutes);
router9.use("/certificates", CertificateRoutes);
router9.use("/tickets/:ticketId/comments", CommentRoutes);
router9.use("/tickets", TicketRoutes);
var indexRouters = router9;

// src/app/app.ts
var app = express10();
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
        `CORS blocked origin: ${normalized}. Add it to FRONTEND_URL environment variable.`
      );
      callback(new Error("CORS policy: This origin is not allowed"));
    },
    credentials: true
  })
);
app.all("/api/v1/auth/*splat", toNodeHandler(auth));
app.use(express10.json());
app.use(cookieParser());
app.use(express10.urlencoded({ extended: true }));
app.get("/", (req, res) => {
  res.send("C A M P U S  --  F I X  running...");
});
app.use("/api/v1", indexRouters);
app.use(
  (err, _req, res, _next) => {
    const statusCode = typeof err?.statusCode === "number" ? err.statusCode : 500;
    res.status(statusCode).json({
      success: false,
      status: "error",
      message: err?.message || "Internal server error"
    });
  }
);
var app_default = app;

// src/index.ts
var index_default = app_default;
export {
  index_default as default
};
