import { IApiErrorResponse } from "@/types/auth";

export const API_BASE_URL =
  process.env.API_URL?.replace(/\/+$/, "") ||
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") ||
  "http://localhost:5000";

export function resolveApiUrl(path: string): string {
  // Route browser requests through Next.js same-origin (/api/v1/...) so
  // authentication cookies bind to the frontend domain and work with SSR cookies().
  if (typeof window !== "undefined") {
    return path;
  }
  return `${API_BASE_URL}${path}`;
}

export interface ApiEnvelope<TData, TMeta = undefined> {
  success: boolean;
  message: string;
  data: TData;
  meta?: TMeta;
}

export async function parseApiError(res: Response, fallback: string): Promise<string> {
  try {
    const body = (await res.json()) as IApiErrorResponse;
    return body?.message || body?.error || fallback;
  } catch {
    return fallback;
  }
}

export async function apiRequest<TData, TMeta = undefined>(
  path: string,
  options: RequestInit = {},
  fallbackError = "Request failed"
): Promise<ApiEnvelope<TData, TMeta>> {
  const isFormData =
    typeof FormData !== "undefined" && options.body instanceof FormData;

  const headers = new Headers(options.headers);
  if (!isFormData && options.body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(resolveApiUrl(path), {
    ...options,
    headers,
    credentials: "include",
  });

  if (!res.ok) {
    const message = await parseApiError(res, fallbackError);
    throw new Error(message);
  }

  return (await res.json()) as ApiEnvelope<TData, TMeta>;
}
