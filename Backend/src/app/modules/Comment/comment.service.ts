import status from "http-status";
import { TicketStatus } from "../../../generated/prisma/enums";
import AppError from "../../Error/AppError";
import { prisma } from "../../lib/prisma";
import { IJwtPayload } from "../../shared/jwt";
import { safeUserSelect } from "../../shared/prismaSelects";
import { assertTicketAccess } from "../../shared/ticketAccess";
import { ICreateCommentPayload } from "./comment.validation";

const findTicketAndCheckAccess = async (ticketId: string, user: IJwtPayload) => {
  const ticket = await prisma.ticket.findUnique({
    where: { id: ticketId },
  });

  if (!ticket) {
    throw new AppError(status.NOT_FOUND, "Ticket not found");
  }

  assertTicketAccess(ticket, user);
  return ticket;
};

const createComment = async (
  ticketId: string,
  payload: ICreateCommentPayload,
  user: IJwtPayload
) => {
  const ticket = await findTicketAndCheckAccess(ticketId, user);

  if (ticket.status === TicketStatus.CLOSED) {
    throw new AppError(status.BAD_REQUEST, "Cannot comment on a closed ticket");
  }

  return prisma.comment.create({
    data: {
      ticketId,
      authorId: user.userId,
      message: payload.message,
      attachmentUrl: payload.attachmentUrl,
    },
    include: {
      author: { select: safeUserSelect },
    },
  });
};

const getComments = async (ticketId: string, user: IJwtPayload) => {
  await findTicketAndCheckAccess(ticketId, user);

  return prisma.comment.findMany({
    where: { ticketId },
    orderBy: { createdAt: "asc" },
    include: {
      author: { select: safeUserSelect },
    },
  });
};

export const CommentServices = {
  createComment,
  getComments,
};
