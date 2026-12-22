export type AuthResult = {
  ok: boolean;
  message: string;
};

const SESSION_KEY = "shine_bookshop_session";
const TOKEN_KEY = "shine_bookshop_access_token";

type ApiPayload = Record<string, unknown>;

async function readResponse(response: Response): Promise<ApiPayload> {
  const text = await response.text();
  if (!text) return {};
  try {
    return JSON.parse(text) as ApiPayload;
  } catch {
    return { message: text };
  }
}

function nestedValue(payload: ApiPayload, keys: string[]): unknown {
  for (const key of keys) {
    if (payload[key] !== undefined && payload[key] !== null) return payload[key];
  }
  const data = payload.data;
  if (data && typeof data === "object") {
    for (const key of keys) {
      const value = (data as ApiPayload)[key];
      if (value !== undefined && value !== null) return value;
    }
  }
  return undefined;
}

function responseMessage(payload: ApiPayload, fallback: string): string {
  const detail = payload.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail[0] && typeof detail[0] === "object") {
    const item = detail[0] as ApiPayload;
    if (typeof item.msg === "string") return item.msg;
  }
  const message = nestedValue(payload, ["message", "detail"]);
  return typeof message === "string" ? message : fallback;
}

function saveSession(payload: ApiPayload) {
  const token = nestedValue(payload, ["access_token", "accessToken", "token"]);
  const user = nestedValue(payload, ["user", "account", "profile"]);
  if (typeof token === "string") localStorage.setItem(TOKEN_KEY, token);
  if (user && typeof user === "object") localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  else if (typeof payload.email === "string") localStorage.setItem(SESSION_KEY, JSON.stringify(payload));
}

export async function fetchProfile(): Promise<{ ok: boolean; profile?: ApiPayload; message: string }> {
  try {
    const response = await fetch("/api/auth/me", {
      method: "GET",
      headers: { accept: "application/json" },
      credentials: "include",
      cache: "no-store",
    });
    const payload = await readResponse(response);
    if (!response.ok) {
      return { ok: false, message: responseMessage(payload, "Unable to load your profile.") };
    }
    if (typeof payload.email === "string") localStorage.setItem(SESSION_KEY, JSON.stringify(payload));
    return { ok: true, profile: payload, message: "Profile loaded." };
  } catch {
    return { ok: false, message: "Unable to reach the authentication service." };
  }
}

export async function logoutAccount(): Promise<AuthResult> {
  try {
    const response = await fetch("/api/auth/logout", {
      method: "POST",
      headers: { "content-type": "application/json" },
      credentials: "include",
    });
    const payload = await readResponse(response);
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(TOKEN_KEY);
    if (!response.ok) {
      return { ok: false, message: responseMessage(payload, "Unable to sign out.") };
    }
    return { ok: true, message: responseMessage(payload, "Signed out successfully.") };
  } catch {
    return { ok: false, message: "Unable to reach the authentication service." };
  }
}

async function postAuth(action: "login" | "register", body: ApiPayload): Promise<AuthResult & { payload?: ApiPayload }> {
  try {
    const response = await fetch(`/api/auth/${action}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
      credentials: "include",
    });
    const payload = await readResponse(response);
    if (!response.ok) {
      return { ok: false, message: responseMessage(payload, `Authentication request failed (${response.status}).`) };
    }
    saveSession(payload);
    return { ok: true, message: responseMessage(payload, action === "login" ? "Signed in successfully." : "Account created successfully."), payload };
  } catch {
    return { ok: false, message: "Unable to reach the authentication service." };
  }
}

export async function registerAccount(
  _name: string,
  email: string,
  password: string,
  _phone?: string,
): Promise<AuthResult> {
  return postAuth("register", {
    email: email.trim().toLowerCase(),
    password,
  });
}

export async function loginAccount(identifier: string, password: string): Promise<AuthResult> {
  const identifierField = process.env.NEXT_PUBLIC_AUTH_LOGIN_IDENTIFIER_FIELD || "email";
  return postAuth("login", { [identifierField]: identifier.trim(), password });
}

export function requestPasswordReset(_identifier: string): AuthResult {
  return {
    ok: false,
    message: "Password reset is not available because the deployed backend does not expose a password-reset endpoint.",
  };
}

export async function resetAccountPassword(_identifier: string, _password: string): Promise<AuthResult> {
  return { ok: false, message: "Password reset is not configured for the backend yet." };
}
