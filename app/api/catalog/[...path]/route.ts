import { NextRequest, NextResponse } from "next/server";

const DEFAULT_API_BASE_URL = "https://bookshop-bakong-khqr-backend.vercel.app";

function backendUrl(path: string[], request: NextRequest) {
  const baseUrl = (
    process.env.CATALOG_API_BASE_URL ||
    process.env.AUTH_API_BASE_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    DEFAULT_API_BASE_URL
  ).replace(/\/+$/, "");
  const upstreamPath = path.join("/");
  if (
    upstreamPath === "categories" ||
    upstreamPath === "books" ||
    upstreamPath.startsWith("books/") ||
    upstreamPath === "cart" ||
    upstreamPath.startsWith("cart/")
  ) {
    return `${baseUrl}/api/${upstreamPath}${request.nextUrl.search}`;
  }
  return "";
}

function proxyHeaders(request: NextRequest) {
  const headers = new Headers({ accept: "application/json" });
  const cartSession = request.headers.get("x-cart-session");
  if (cartSession) headers.set("x-cart-session", cartSession);
  if (request.headers.has("content-type")) {
    headers.set("content-type", request.headers.get("content-type")!);
  }
  return headers;
}

async function proxy(request: NextRequest, path: string[], method: "GET" | "PUT" | "DELETE") {
  const url = backendUrl(path, request);
  if (!url) return NextResponse.json({ message: "Unsupported catalog route." }, { status: 404 });

  try {
    const upstream = await fetch(url, {
      method,
      headers: proxyHeaders(request),
      body: method === "PUT" ? await request.text() : undefined,
      cache: "no-store",
    });
    const responseBody = await upstream.text();
    return new NextResponse(responseBody || null, {
      status: upstream.status,
      headers: { "content-type": upstream.headers.get("content-type") || "application/json" },
    });
  } catch (error) {
    console.error("Catalog backend request failed", error);
    return NextResponse.json({ message: "Unable to reach the catalog service." }, { status: 502 });
  }
}

export async function GET(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  return proxy(request, path, "GET");
}

export async function PUT(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  return proxy(request, path, "PUT");
}

export async function DELETE(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  return proxy(request, path, "DELETE");
}
