import express from "express";
import { AdminRoutes } from "../Admin/admin.route";
import { AiRoutes } from "../Ai/ai.route";
import { CertificateRoutes } from "../Certificate/certificate.route";
import { CommentRoutes } from "../Comment/comment.route";
import { TicketRoutes } from "../Ticket/ticket.route";
import { UploadRoutes } from "../Upload/upload.route";
import { UserRoutes } from "../User/user.route";
import { VolunteerRoutes } from "../Volunteer/volunteer.route";

const router = express.Router();

router.use("/users", UserRoutes);
router.use("/admin", AdminRoutes);
router.use("/ai", AiRoutes);
router.use("/upload", UploadRoutes);
router.use("/volunteers", VolunteerRoutes);
router.use("/certificates", CertificateRoutes);
router.use("/tickets/:ticketId/comments", CommentRoutes);
router.use("/tickets", TicketRoutes);

export const indexRouters = router;