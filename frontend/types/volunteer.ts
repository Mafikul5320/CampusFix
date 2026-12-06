import { IAuthUser } from "@/types/auth";
import { ITicketsMeta } from "@/types/ticket";

export type ApplicationStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface IVolunteerApplication {
  id: string;
  userId: string;
  department: string;
  skills: string;
  motivation: string;
  idCardUrl?: string | null;
  status: ApplicationStatus;
  adminNote?: string | null;
  reviewedById?: string | null;
  createdAt: string;
  updatedAt: string;
  user: IAuthUser;
  reviewedBy?: IAuthUser | null;
}

export interface IApplyVolunteerPayload {
  department: string;
  skills: string;
  motivation: string;
  idCardUrl?: string;
}

export interface IReviewVolunteerPayload {
  action: "APPROVE" | "REJECT";
  adminNote?: string;
}

export interface IVolunteerApplicationsQueryParams {
  status?: ApplicationStatus | "";
  page?: number;
  limit?: number;
}

export interface IVolunteerApplicationsResponse {
  applications: IVolunteerApplication[];
  meta: ITicketsMeta;
}
