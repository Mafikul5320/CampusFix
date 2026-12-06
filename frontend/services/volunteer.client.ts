import { apiRequest } from "@/lib/api";
import { ITicketsMeta } from "@/types/ticket";
import {
  IApplyVolunteerPayload,
  IReviewVolunteerPayload,
  IVolunteerApplication,
  IVolunteerApplicationsQueryParams,
  IVolunteerApplicationsResponse,
} from "@/types/volunteer";

export const volunteerClientService = {
  async applyForVolunteer(
    payload: IApplyVolunteerPayload
  ): Promise<IVolunteerApplication> {
    const cleanPayload: IApplyVolunteerPayload = {
      department: payload.department.trim(),
      skills: payload.skills.trim(),
      motivation: payload.motivation.trim(),
      ...(payload.idCardUrl?.trim() ? { idCardUrl: payload.idCardUrl.trim() } : {}),
    };

    const res = await apiRequest<IVolunteerApplication>(
      "/api/v1/volunteers/apply",
      {
        method: "POST",
        body: JSON.stringify(cleanPayload),
      },
      "Failed to submit volunteer application"
    );
    return res.data;
  },

  async getMyApplication(): Promise<IVolunteerApplication | null> {
    const res = await apiRequest<IVolunteerApplication | null>(
      "/api/v1/volunteers/my-application",
      { method: "GET" },
      "Failed to load your volunteer application"
    );
    return res.data ?? null;
  },

  async getApplications(
    params: IVolunteerApplicationsQueryParams = {}
  ): Promise<IVolunteerApplicationsResponse> {
    const sp = new URLSearchParams();
    if (params.status) sp.set("status", params.status);
    sp.set("page", String(params.page ?? 1));
    sp.set("limit", String(params.limit ?? 20));

    const res = await apiRequest<IVolunteerApplication[], ITicketsMeta>(
      `/api/v1/volunteers/applications?${sp.toString()}`,
      { method: "GET" },
      "Failed to load volunteer applications"
    );

    const applications = res.data ?? [];
    return {
      applications,
      meta: res.meta ?? {
        page: params.page ?? 1,
        limit: params.limit ?? 20,
        total: applications.length,
        totalPages: 1,
      },
    };
  },

  async reviewApplication(
    id: string,
    payload: IReviewVolunteerPayload
  ): Promise<IVolunteerApplication> {
    const res = await apiRequest<IVolunteerApplication>(
      `/api/v1/volunteers/applications/${id}/review`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      },
      "Failed to review volunteer application"
    );
    return res.data;
  },
};
