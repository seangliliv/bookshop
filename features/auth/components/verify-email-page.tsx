"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AuthLayout } from "./auth-layout";

type Status = "loading" | "success" | "error";

export function VerifyEmailPage() {
  const [status, setStatus] = useState<Status>("loading");
  const [message, setMessage] = useState("Verifying your email...");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");
    if (!token) {
      setStatus("error");
      setMessage("This verification link is missing its token.");
      return;
    }

    async function verify() {
      try {
        const response = await fetch("/api/auth/verify-email", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ token }),
          credentials: "include",
        });
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) {
          setStatus("error");
          setMessage(payload.detail || payload.message || "Email verification failed.");
          return;
        }
        setStatus("success");
        setMessage(payload.message || "Email verified successfully.");
      } catch {
        setStatus("error");
        setMessage("Unable to reach the authentication service.");
      }
    }

    verify();
  }, []);

  return (
    <AuthLayout variant="login" title="Verify Your Email" subtitle="Confirm the email address for your reader account.">
      {status === "loading" ? <p role="status">{message}</p> : null}
      {status === "success" ? <p className="auth-success" role="status">{message}</p> : null}
      {status === "error" ? <p className="auth-error" role="alert">{message}</p> : null}
      {status !== "loading" ? (
        <Link className="auth-demo-link" href="/login">Continue to Sign In</Link>
      ) : null}
    </AuthLayout>
  );
}
