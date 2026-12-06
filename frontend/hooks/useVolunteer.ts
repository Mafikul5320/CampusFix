"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ADMIN_USERS_QUERY_KEY } from "@/hooks/useAdmin";
import { AUTH_SESSION_QUERY_KEY } from "@/hooks/useAuth";
import { volunteerClientService } from "@/services/volunteer.client";
import {
  IApplyVolunteerPayload,
  IReviewVolunteerPayload,
  IVolunteerApplication,
  IVolunteerApplicationsQueryParams,
  IVolunteerApplicationsResponse,
} from "@/types/volunteer";

export const MY_VOLUNTEER_APPLICATION_KEY = ["volunteer", "my-application"] as const;
export const VOLUNTEER_APPLICATIONS_KEY = ["volunteer", "applications"] as const;

export function useMyVolunteerApplicationQuery(enabled = true) {
  return useQuery<IVolunteerApplication | null, Error>({
    queryKey: MY_VOLUNTEER_APPLICATION_KEY,
    queryFn: volunteerClientService.getMyApplication,
    enabled,
  });
}

export function useVolunteerApplicationsQuery(
  params: IVolunteerApplicationsQueryParams = {},
  enabled = true
) {
  return useQuery<IVolunteerApplicationsResponse, Error>({
    queryKey: [...VOLUNTEER_APPLICATIONS_KEY, params],
    queryFn: () => volunteerClientService.getApplications(params),
    enabled,
  });
}

export function useApplyVolunteerMutation() {
  const queryClient = useQueryClient();

  return useMutation<IVolunteerApplication, Error, IApplyVolunteerPayload>({
    mutationFn: volunteerClientService.applyForVolunteer,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MY_VOLUNTEER_APPLICATION_KEY });
      queryClient.invalidateQueries({ queryKey: VOLUNTEER_APPLICATIONS_KEY });
      toast.success("Volunteer application submitted! An admin will review it soon.");
    },
    onError: (err) => {
      toast.error(err.message || "Failed to submit application");
    },
  });
}

export function useReviewVolunteerMutation() {
  const queryClient = useQueryClient();

  return useMutation<
    IVolunteerApplication,
    Error,
    { id: string; payload: IReviewVolunteerPayload }
  >({
    mutationFn: ({ id, payload }) =>
      volunteerClientService.reviewApplication(id, payload),
    onSuccess: (application) => {
      queryClient.invalidateQueries({ queryKey: VOLUNTEER_APPLICATIONS_KEY });
      queryClient.invalidateQueries({ queryKey: MY_VOLUNTEER_APPLICATION_KEY });
      queryClient.invalidateQueries({ queryKey: ADMIN_USERS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: AUTH_SESSION_QUERY_KEY });
      toast.success(
        application.status === "APPROVED"
          ? `${application.user.name} promoted to Campus Support Volunteer!`
          : `Application from ${application.user.name} was rejected.`
      );
    },
    onError: (err) => {
      toast.error(err.message || "Failed to review application");
    },
  });
}
