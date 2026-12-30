import express from "express";
import { Role } from "../../../generated/prisma/enums";
import { middleware } from "../../middleware/middleware";
import { validateRequest } from "../../middleware/validateRequest";
import { TicketControllers } from "./ticket.controller";
import { TicketValidation } from "./ticket.validation";

const router = express.Router();

router.post(
    "/",
    middleware(Role.USER, Role.STAFF, Role.ADMIN),
    validateRequest(TicketValidation.createTicketSchema),
    TicketControllers.createTicket,
);

router.get("/public", TicketControllers.getPublicTickets);

router.get("/public/stats", TicketControllers.getPublicStats);

router.get("/public/track/:ticketCode", TicketControllers.trackPublicTicket);

router.get(
    "/",
    middleware(Role.USER, Role.STAFF, Role.ADMIN),
    TicketControllers.getTickets,
);

router.get(
    "/:id",
    middleware(Role.USER, Role.STAFF, Role.ADMIN),
    TicketControllers.getTicketById,
);

router.patch(
    "/:id/assign",
    middleware(Role.ADMIN),
    validateRequest(TicketValidation.assignTicketSchema),
    TicketControllers.assignTicket,
);

router.patch(
    "/:id/status",
    middleware(Role.STAFF),
    validateRequest(TicketValidation.updateTicketStatusSchema),
    TicketControllers.updateTicketStatus,
);

router.patch(
    "/:id/verify",
    middleware(Role.USER, Role.STAFF, Role.ADMIN),
    validateRequest(TicketValidation.verifyTicketSchema),
    TicketControllers.verifyTicket,
);

router.patch(
    "/:id/credit-hours",
    middleware(Role.ADMIN),
    validateRequest(TicketValidation.updateCreditHoursSchema),
    TicketControllers.updateTicketCreditHours,
);

export const TicketRoutes = router;
