import { NextRequest, NextResponse } from "next/server";

const DEFAULT_API_BASE_URL = "https://bookshop-bakong-khqr-backend.vercel.app";

function backendUrl(path: string) {
  const baseUrl = (process.env.AUTH_API_BASE_URL || process.env.NEXT_PUBLIC_API_BASE_URL || DEFAULT_API_BASE_URL).replace(/\/+$/, "");
  const routes: Record<string, string> = {
    login: process.env.AUTH_LOGIN_PATH || "/api/auth/login",
    register: process.env.AUTH_REGISTER_PATH || "/api/auth/register",
    "verify-email": "/api/auth/verify-email",
    "verification-email": "/api/auth/verification-email",
    "forgot-password": "/api/auth/forgot-password",
    "reset-password": "/api/auth/reset-password",
    "telegram/link": "/api/auth/telegram/link",
    "telegram/unlink": "/api/auth/telegram/unlink",
    "telegram/login": "/api/auth/telegram/login",
    me: "/api/auth/me",
    logout: "/api/auth/logout",
  };
  const actionKey = path.includes("/") ? path : path;
  const route = routes[actionKey];
  if (!route) return "";
  return `${baseUrl}/${route.replace(/^\/+/, "")}`;
}

export async function POST(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  const action = path.join("/");
  if (![
    "login",
    "register",
    "verify-email",
    "verification-email",
    "forgot-password",
    "reset-password",
    "telegram/link",
    "telegram/unlink",
    "telegram/login",
    "logout",
  ].includes(action)) {
    return NextResponse.json({ message: "Unsupported auth action." }, { status: 404 });
  }
  const url = backendUrl(action);
  if (!url) {
    return NextResponse.json({ message: "Authentication route is not configured." }, { status: 404 });
  }

  try {
    const body = await request.text();
    const upstream = await fetch(url, {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
        ...(request.headers.has("cookie") ? { cookie: request.headers.get("cookie")! } : {}),
        ...(request.headers.has("origin") ? { origin: request.headers.get("origin")! } : {}),
      },
      body,
      cache: "no-store",
    });
    const responseBody = await upstream.text();
    const contentType = upstream.headers.get("content-type") || "";
    if (!upstream.ok) {
      console.error("Authentication backend returned an error", {
        action,
        status: upstream.status,
        url,
      });
    }
    const isCloudflareChallenge =
      (contentType.includes("text/html") || responseBody.includes("Just a moment")) &&
      (responseBody.includes("cdn-cgi/challenge-platform") || responseBody.includes("cf_chl_opt"));

    if (isCloudflareChallenge) {
      console.error("Authentication backend returned a Cloudflare challenge", {
        status: upstream.status,
        url,
      });
      return NextResponse.json(
        {
          message: "Authentication backend is protected by Cloudflare. Allow this server or disable its challenge for API traffic.",
        },
        { status: 502 },
      );
    }

    const headers = new Headers();
    headers.set("content-type", contentType || "application/json");

    const setCookieHeaders = (
      upstream.headers as Headers & { getSetCookie?: () => string[] }
    ).getSetCookie?.();
    if (setCookieHeaders?.length) {
      for (const cookie of setCookieHeaders) headers.append("set-cookie", cookie);
    } else {
      const setCookie = upstream.headers.get("set-cookie");
      if (setCookie) headers.append("set-cookie", setCookie);
    }

    return new NextResponse(responseBody || null, { status: upstream.status, headers });
  } catch (error) {
    console.error("Auth backend request failed", error);
    return NextResponse.json(
      { message: "Unable to reach the authentication service." },
      { status: 502 },
    );
  }
}

export async function GET(_request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  const action = path[0];
  if (action !== "me") {
    return NextResponse.json({ message: "Unsupported auth action." }, { status: 404 });
  }
  const url = backendUrl(action);

  try {
    const upstream = await fetch(url, {
      method: "GET",
      headers: {
        accept: "application/json",
        ...(_request.headers.has("cookie") ? { cookie: _request.headers.get("cookie")! } : {}),
        ...(_request.headers.has("origin") ? { origin: _request.headers.get("origin")! } : {}),
      },
      cache: "no-store",
    });
    const responseBody = await upstream.text();
    const headers = new Headers();
    headers.set("content-type", upstream.headers.get("content-type") || "application/json");
    return new NextResponse(responseBody || null, { status: upstream.status, headers });
  } catch (error) {
    console.error("Auth profile request failed", error);
    return NextResponse.json(
      { message: "Unable to reach the authentication service." },
      { status: 502 },
    );
  }
}
