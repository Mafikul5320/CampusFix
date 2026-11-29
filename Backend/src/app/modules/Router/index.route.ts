import express from "express";
import { AdminRoutes } from "../Admin/admin.route";
import { CommentRoutes } from "../Comment/comment.route";
import { TicketRoutes } from "../Ticket/ticket.route";
import { UploadRoutes } from "../Upload/upload.route";
import { UserRoutes } from "../User/user.route";

const router = express.Router();

router.use("/users", UserRoutes);
router.use("/admin", AdminRoutes);
router.use("/upload", UploadRoutes);
router.use("/tickets/:ticketId/comments", CommentRoutes);
router.use("/tickets", TicketRoutes);

export const indexRouters = router;