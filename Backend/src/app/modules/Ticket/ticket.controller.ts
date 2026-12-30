import { Request, Response } from "express";
import status from "http-status";
import AppError from "../../Error/AppError";
import { cashAsync } from "../../shared/cashAsync";
import { sendResponse } from "../../shared/sendResponse";
import { TicketServices } from "./ticket.service";
import { TicketValidation } from "./ticket.validation";

const createTicket = cashAsync(async (req: Request, res: Response) => {
    const result = await TicketServices.createTicket(req.body, req.user!.userId);

    sendResponse(res, {
        httpStatusCode: status.CREATED,
        success: true,
        message: "Ticket created successfully",
        data: result,
    });
});

const parseTicketsQuery = (query: Request["query"]) => {
    const parsedQuery = TicketValidation.listTicketsQuerySchema.safeParse(query);
    if (!parsedQuery.success) {
        const message = parsedQuery.error.issues
            .map((issue) => `${issue.path.join(".") || "query"}: ${issue.message}`)
            .join(", ");
        throw new AppError(status.BAD_REQUEST, message);
    }
    return parsedQuery.data;
};

const getPublicTickets = cashAsync(async (req: Request, res: Response) => {
    const query = parseTicketsQuery(req.query);
    const { tickets, meta } = await TicketServices.getPublicTickets(query);

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "Public tickets retrieved successfully",
        data: tickets,
        meta,
    });
});

const getPublicStats = cashAsync(async (_req: Request, res: Response) => {
    const stats = await TicketServices.getPublicStats();

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "Public campus impact stats retrieved successfully",
        data: stats,
    });
});

const trackPublicTicket = cashAsync(async (req: Request, res: Response) => {
    const ticketCode = String(req.params.ticketCode || "");
    const ticket = await TicketServices.trackPublicTicket(ticketCode);

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "Public ticket tracking retrieved successfully",
        data: ticket,
    });
});

const getTickets = cashAsync(async (req: Request, res: Response) => {
    const query = parseTicketsQuery(req.query);

    const { tickets, meta } = await TicketServices.getTickets(query, req.user!);

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "Tickets retrieved successfully",
        data: tickets,
        meta,
    });
});

const getTicketById = cashAsync(async (req: Request, res: Response) => {
    const ticketId = String(req.params.id);
    const result = await TicketServices.getTicketById(ticketId, req.user!);

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "Ticket retrieved successfully",
        data: result,
    });
});

const assignTicket = cashAsync(async (req: Request, res: Response) => {
    const ticketId = String(req.params.id);
    const result = await TicketServices.assignTicket(
        ticketId,
        req.body,
        req.user!.userId,
    );

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "Ticket assigned successfully",
        data: result,
    });
});

const updateTicketStatus = cashAsync(async (req: Request, res: Response) => {
    const ticketId = String(req.params.id);
    const result = await TicketServices.updateTicketStatus(
        ticketId,
        req.body,
        req.user!.userId,
    );

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "Ticket status updated successfully",
        data: result,
    });
});

const verifyTicket = cashAsync(async (req: Request, res: Response) => {
    const ticketId = String(req.params.id);
    const result = await TicketServices.verifyTicket(
        ticketId,
        req.body,
        req.user!.userId,
    );

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "Ticket verification processed successfully",
        data: result,
    });
});

const updateTicketCreditHours = cashAsync(async (req: Request, res: Response) => {
    const ticketId = String(req.params.id);
    const result = await TicketServices.updateTicketCreditHours(
        ticketId,
        req.body,
        req.user!.userId,
    );

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "Ticket credit hours updated successfully",
        data: result,
    });
});

export const TicketControllers = {
    createTicket,
    getPublicTickets,
    getPublicStats,
    trackPublicTicket,
    getTickets,
    getTicketById,
    assignTicket,
    updateTicketStatus,
    verifyTicket,
    updateTicketCreditHours,
};
