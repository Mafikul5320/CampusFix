import { Request, Response } from "express";
import status from "http-status";
import { cashAsync } from "../../shared/cashAsync";
import { sendResponse } from "../../shared/sendResponse";
import { AiServices } from "./ai.service";
import { AiValidation } from "./ai.validation";

const ticketAssistant = cashAsync(async (req: Request, res: Response) => {
  const input = AiValidation.parseTicketAssistantInput(req.body, req.file);
  const result = await AiServices.ticketAssistant(input, req.user!.userId);

  sendResponse(res, {
    httpStatusCode: status.OK,
    success: true,
    message: "AI ticket assistant response generated successfully",
    data: result,
  });
});

export const AiControllers = {
  ticketAssistant,
};
