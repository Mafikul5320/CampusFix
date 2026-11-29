import "server-only";

import { cookies } from "next/headers";
import { IApiResponse, IAuthUser } from "@/types/auth";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") || "http://localhost:5000";

/**
 * Fetches the current authenticated user during Server-Side Rendering (SSR)
 * by forwarding incoming request cookies to the Express backend.
 */
export async function getServerSession(): Promise<IAuthUser | null> {
  try {
    const cookieStore = await cookies();
    const cookieHeader = cookieStore.toString();

    if (!cookieHeader) {
      return null;
    }

    const res = await fetch(`${API_BASE_URL}/api/v1/users/me`, {
      method: "GET",
      headers: {
        cookie: cookieHeader,
      },
      cache: "no-store",
    });

    if (!res.ok) {
      return null;
    }

    const json = (await res.json()) as IApiResponse<{ user: IAuthUser }>;
    return json.data?.user ?? null;
  } catch {
    return null;
  }
}
