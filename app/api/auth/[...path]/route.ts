import { NextRequest, NextResponse } from "next/server";

const DEFAULT_API_BASE_URL = "https://bookshop-bakong-khqr-backend.vercel.app";

function backendUrl(path: string) {
  const baseUrl = (process.env.AUTH_API_BASE_URL || process.env.NEXT_PUBLIC_API_BASE_URL || DEFAULT_API_BASE_URL).replace(/\/+$/, "");
  const route = path === "login"
    ? (process.env.AUTH_LOGIN_PATH || "/api/auth/login")
    : (process.env.AUTH_REGISTER_PATH || "/api/auth/register");
  return `${baseUrl}/${route.replace(/^\/+/, "")}`;
}

export async function POST(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  const action = path[0];
  if (action !== "login" && action !== "register") {
    return NextResponse.json({ message: "Unsupported auth action." }, { status: 404 });
  }

  try {
    const body = await request.text();
    const upstream = await fetch(backendUrl(action), {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
      },
      body,
      cache: "no-store",
    });
    const responseBody = await upstream.text();
    const contentType = upstream.headers.get("content-type") || "";
    const isCloudflareChallenge =
      (contentType.includes("text/html") || responseBody.includes("Just a moment")) &&
      (responseBody.includes("cdn-cgi/challenge-platform") || responseBody.includes("cf_chl_opt"));

    if (isCloudflareChallenge) {
      console.error("Authentication backend returned a Cloudflare challenge", {
        status: upstream.status,
        url: backendUrl(action),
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
