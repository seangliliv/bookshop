"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { requestPasswordReset, resetAccountPassword } from "../lib/auth-api";
import { AuthLayout } from "./auth-layout";

export function ForgotPasswordPage() {
  const [method, setMethod] = useState<"mobile" | "email">("mobile");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    setSubmitting(true);
    const data = new FormData(event.currentTarget);
    const identifier = String(data.get("identifier") || "").trim();
    if (!identifier) {
      setSubmitting(false);
      return;
    }
    if (method === "mobile") {
      setError("Mobile password reset is not available. Use Email Address.");
      setSubmitting(false);
      return;
    }
    const result = await requestPasswordReset(identifier);
    setSubmitting(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setMessage(result.message);
  }

  return (
    <AuthLayout variant="recovery" title="Forgot password?" subtitle="Enter your email and we’ll prepare reset instructions.">
      <div className="auth-recovery-tabs">
        <button type="button" className={method === "mobile" ? "active" : ""} onClick={() => { setMethod("mobile"); setMessage(""); setError(""); }}>Cambodia Mobile (SMS / Telegram)</button>
        <button type="button" className={method === "email" ? "active" : ""} onClick={() => { setMethod("email"); setMessage(""); setError(""); }}>Email Address</button>
      </div>
      <form className="auth-form" onSubmit={submit}>
        <label>
          {method === "mobile" ? "Registered Mobile Number" : "Registered Email Address"}
          <div className="auth-input-with-icon">
            <span>{method === "mobile" ? "▥" : "@"}</span>
            <input name="identifier" type={method === "email" ? "email" : "text"} inputMode={method === "mobile" ? "tel" : "email"} autoComplete={method === "email" ? "email" : "tel"} placeholder={method === "mobile" ? "+855 12 345 678" : "you@example.com"} required />
          </div>
        </label>
        {error ? <p className="auth-error" role="alert">{error}</p> : null}
        {message ? <p className="auth-success" role="status">{message}</p> : null}
        <button className="auth-submit" type="submit" disabled={submitting}>
          {submitting ? "Sending…" : "Send Password Reset Instructions →"}
        </button>
      </form>
      <p className="auth-switch"><Link href="/login">← Remembered password? Back to Sign In</Link></p>
    </AuthLayout>
  );
}

export function ResetPasswordPage() {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    const data = new FormData(event.currentTarget);

    const password = String(data.get("password") || "");
    const confirmPassword = String(data.get("confirmPassword") || "");
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    const token = new URLSearchParams(window.location.search).get("token") || "";
    if (!token) {
      setError("This reset link is missing its token.");
      return;
    }
    setSubmitting(true);
    const result = await resetAccountPassword(token, password);
    setSubmitting(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setMessage(result.message);
    window.setTimeout(() => router.push("/login"), 800);
  }

  return (
    <AuthLayout
      variant="recovery"
      title="Reset password"
      subtitle="Choose a new password for your account."
    >
      <form className="auth-form" onSubmit={submit}>
        <label>
          New password
          <input name="password" type="password" autoComplete="new-password" placeholder="At least 8 characters" required />
        </label>
        <label>
          Confirm new password
          <input name="confirmPassword" type="password" autoComplete="new-password" placeholder="Repeat your password" required />
        </label>
        {error ? <p className="auth-error" role="alert">{error}</p> : null}
        {message ? <p className="auth-success" role="status">{message}</p> : null}
        <button className="auth-submit" type="submit" disabled={submitting}>
          {submitting ? "Updating…" : "Update password"}
        </button>
      </form>
    </AuthLayout>
  );
}
