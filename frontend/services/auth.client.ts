import { resolveApiUrl } from "@/lib/api";
import {
  IApiErrorResponse,
  IApiResponse,
  IAuthResponse,
  IAuthUser,
  ILoginPayload,
  IRegisterPayload,
  IUpdateProfilePayload,
} from "@/types/auth";

async function parseErrorMessage(res: Response, fallback: string): Promise<string> {
  try {
    const body = (await res.json()) as IApiErrorResponse;
    return body?.message || body?.error || fallback;
  } catch {
    return fallback;
  }
}

async function postJson<TResponse, TPayload>(
  path: string,
  payload: TPayload,
  fallbackError: string
): Promise<TResponse> {
  const res = await fetch(resolveApiUrl(path), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const message = await parseErrorMessage(res, fallbackError);
    throw new Error(message);
  }

  const json = (await res.json()) as IApiResponse<TResponse>;
  return json.data;
}

function normalizeOptionalString(value?: string): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

export const authClientService = {
  async login(payload: ILoginPayload): Promise<IAuthResponse> {
    return postJson<IAuthResponse, ILoginPayload>(
      "/api/v1/users/signin",
      {
        email: payload.email.trim(),
        password: payload.password,
      },
      "Invalid email or password"
    );
  },

  async register(payload: IRegisterPayload): Promise<IAuthResponse> {
    const cleanUniversityId = normalizeOptionalString(payload.universityId);
    const cleanPayload: IRegisterPayload = {
      name: payload.name.trim(),
      email: payload.email.trim().toLowerCase(),
      password: payload.password,
      universityId: cleanUniversityId,
      phone: normalizeOptionalString(payload.phone),
      department: normalizeOptionalString(payload.department),
      designation: normalizeOptionalString(payload.designation),
    };

    try {
      return await postJson<IAuthResponse, IRegisterPayload>(
        "/api/v1/users/signup",
        cleanPayload,
        "Unable to create account. Please try again."
      );
    } catch (error) {
      const msg = error instanceof Error ? error.message : "";
      if (cleanUniversityId && msg === "Failed to create user") {
        throw new Error(
          "Registration failed. That University ID may already be registered to another account."
        );
      }
      throw error;
    }
  },

  async logout(): Promise<void> {
    const res = await fetch(resolveApiUrl("/api/v1/users/signout"), {
      method: "POST",
      credentials: "include",
    });

    if (!res.ok) {
      const message = await parseErrorMessage(res, "Failed to sign out");
      throw new Error(message);
    }
  },

  async getSession(): Promise<IAuthUser | null> {
    const res = await fetch(resolveApiUrl("/api/v1/users/me"), {
      method: "GET",
      credentials: "include",
    });

    if (res.status === 401 || res.status === 403) {
      return null;
    }

    if (!res.ok) {
      const message = await parseErrorMessage(res, "Failed to fetch session");
      throw new Error(message);
    }

    const json = (await res.json()) as IApiResponse<{ user: IAuthUser }>;
    return json.data?.user ?? null;
  },

  async updateProfile(payload: IUpdateProfilePayload): Promise<IAuthUser> {
    const res = await fetch(resolveApiUrl("/api/v1/users/me"), {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const message = await parseErrorMessage(res, "Failed to update profile");
      throw new Error(message);
    }

    const json = (await res.json()) as IApiResponse<{ user: IAuthUser }>;
    return json.data.user;
  },
};
