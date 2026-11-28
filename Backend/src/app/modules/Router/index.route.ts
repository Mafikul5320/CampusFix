import express from "express";
import { TicketRoutes } from "../Ticket/ticket.route";
import { UserRoutes } from "../User/user.route";

const router = express.Router();

router.use("/users", UserRoutes);
router.use("/tickets", TicketRoutes);

export const indexRouters = router;