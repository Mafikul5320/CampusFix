import { NextRequest, NextResponse } from "next/server";
import { API_BASE_URL } from "@/lib/api";

const FORWARDED_REQUEST_HEADERS = [
  "accept",
  "accept-language",
  "authorization",
  "content-type",
  "cookie",
  "origin",
  "user-agent",
] as const;

function isRequestHttps(req: NextRequest): boolean {
  const forwardedProto = req.headers.get("x-forwarded-proto");
  if (forwardedProto) {
    return forwardedProto.split(",")[0]?.trim().toLowerCase() === "https";
  }
  return req.nextUrl.protocol === "https:";
}

function adaptSetCookieForFrontend(cookie: string, isHttps: boolean): string {
  // Remove upstream Domain so the cookie binds as first-party to the frontend host.
  let adapted = cookie.replace(/;\s*Domain=[^;]+/gi, "");

  if (isHttps) {
    adapted = adapted.replace(/;\s*SameSite=(None|Strict|Lax)/gi, "; SameSite=Lax");
    if (!/;\s*SameSite=/i.test(adapted)) {
      adapted += "; SameSite=Lax";
    }
    if (!/;\s*Secure\b/i.test(adapted)) {
      adapted += "; Secure";
    }
  } else {
    // Allow local HTTP development (e.g. http://localhost:3000) to store cookies from HTTPS backend.
    adapted = adapted.replace(/^__Secure-/i, "");
    adapted = adapted.replace(/;\s*Secure\b/gi, "");
    adapted = adapted.replace(/;\s*SameSite=(None|Strict|Lax)/gi, "; SameSite=Lax");
  }

  return adapted;
}

async function proxyToBackend(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
): Promise<NextResponse> {
  const { path } = await context.params;
  const targetUrl = `${API_BASE_URL}/api/v1/${path.join("/")}${req.nextUrl.search}`;

  const upstreamHeaders = new Headers();
  FORWARDED_REQUEST_HEADERS.forEach((headerName) => {
    const value = req.headers.get(headerName);
    if (value) {
      upstreamHeaders.set(headerName, value);
    }
  });

  if (!upstreamHeaders.has("origin")) {
    upstreamHeaders.set("origin", req.nextUrl.origin);
  }

  const hasBody = req.method !== "GET" && req.method !== "HEAD";
  const body = hasBody ? await req.arrayBuffer() : undefined;

  let upstreamRes: Response;
  try {
    upstreamRes = await fetch(targetUrl, {
      method: req.method,
      headers: upstreamHeaders,
      body,
      redirect: "manual",
      cache: "no-store",
    });
  } catch {
    return NextResponse.json(
      {
        success: false,
        status: "error",
        message: "Unable to reach CampusFix backend service",
      },
      { status: 502 }
    );
  }

  const responseHeaders = new Headers();
  const contentType = upstreamRes.headers.get("content-type");
  if (contentType) {
    responseHeaders.set("content-type", contentType);
  }

  const location = upstreamRes.headers.get("location");
  if (location) {
    responseHeaders.set("location", location);
  }

  const isHttps = isRequestHttps(req);
  const setCookies =
    typeof upstreamRes.headers.getSetCookie === "function"
      ? upstreamRes.headers.getSetCookie()
      : [];

  setCookies.forEach((cookie) => {
    responseHeaders.append(
      "set-cookie",
      adaptSetCookieForFrontend(cookie, isHttps)
    );
  });

  const payload = await upstreamRes.arrayBuffer();
  return new NextResponse(payload, {
    status: upstreamRes.status,
    headers: responseHeaders,
  });
}

export const GET = proxyToBackend;
export const POST = proxyToBackend;
export const PUT = proxyToBackend;
export const PATCH = proxyToBackend;
export const DELETE = proxyToBackend;
export const OPTIONS = proxyToBackend;
export const HEAD = proxyToBackend;
