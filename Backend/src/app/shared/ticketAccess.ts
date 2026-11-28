import status from "http-status";
import { Role } from "../../generated/prisma/enums";
import AppError from "../Error/AppError";
import { IJwtPayload } from "./jwt";

export interface ITicketOwnership {
    reporterId: string;
    assignedStaffId: string | null;
}

export const canAccessTicket = (
    ticket: ITicketOwnership,
    user: Pick<IJwtPayload, "userId" | "role">,
): boolean => {
    if (user.role === Role.ADMIN) return true;
    if (ticket.reporterId === user.userId) return true;
    if (ticket.assignedStaffId === user.userId) return true;
    return false;
};

export const assertTicketAccess = (
    ticket: ITicketOwnership,
    user: Pick<IJwtPayload, "userId" | "role">,
): void => {
    if (!canAccessTicket(ticket, user)) {
        throw new AppError(
            status.FORBIDDEN,
            "Forbidden: You do not have permission to access this ticket",
        );
    }
};
