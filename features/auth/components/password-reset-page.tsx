"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { requestPasswordReset, resetAccountPassword } from "../lib/auth-api";
import { AuthLayout } from "./auth-layout";

export function ForgotPasswordPage() {
  const [method, setMethod] = useState<"mobile" | "email">("mobile");
  const [otpSent, setOtpSent] = useState(false);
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
    if (otpSent) {
      const otp = String(data.get("otp") || "").trim();
      if (!/^\d{6}$/.test(otp)) {
        setError("Enter the 6-digit demo OTP.");
        setSubmitting(false);
        return;
      }
      setMessage("Identity confirmed. Continue to create a new password.");
      setSubmitting(false);
      return;
    }
    const result = requestPasswordReset(identifier);
    sessionStorage.setItem("shine_bookshop_reset_identifier", identifier);
    setMessage(result.message);
    setOtpSent(true);
    setSubmitting(false);
  }

  return (
    <AuthLayout variant="recovery" title="Forgot password?" subtitle="Enter your email and we’ll prepare reset instructions.">
      <div className="auth-recovery-tabs">
        <button type="button" className={method === "mobile" ? "active" : ""} onClick={() => { setMethod("mobile"); setOtpSent(false); setMessage(""); }}>Cambodia Mobile (SMS / Telegram)</button>
        <button type="button" className={method === "email" ? "active" : ""} onClick={() => { setMethod("email"); setOtpSent(false); setMessage(""); }}>Email Address</button>
      </div>
      <form className="auth-form" onSubmit={submit}>
        {!otpSent ? (
          <label>
            {method === "mobile" ? "Registered Mobile Number" : "Registered Email Address"}
            <div className="auth-input-with-icon">
              <span>{method === "mobile" ? "▥" : "@"}</span>
              <input name="identifier" type={method === "email" ? "email" : "text"} inputMode={method === "mobile" ? "tel" : "email"} autoComplete={method === "email" ? "email" : "tel"} placeholder={method === "mobile" ? "+855 12 345 678" : "you@example.com"} required />
            </div>
          </label>
        ) : (
          <label>
            6-Digit OTP Code
            <input name="otp" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} placeholder="000000" required />
          </label>
        )}
        {error ? <p className="auth-error" role="alert">{error}</p> : null}
        {message ? <p className="auth-success" role="status">{message}</p> : null}
        {otpSent && message.includes("Identity confirmed") ? <Link className="auth-demo-link" href="/reset-password">Continue to reset password (demo)</Link> : null}
        <button className="auth-submit" type="submit" disabled={submitting}>
          {submitting ? "Processing…" : otpSent ? "Verify 6-Digit OTP →" : "Send 6-Digit OTP Code →"}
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

    const identifier = sessionStorage.getItem("shine_bookshop_reset_identifier") || "";
    if (!identifier) {
      setError("Start from Forgot password so we know which account to update.");
      return;
    }
    setSubmitting(true);
    const result = await resetAccountPassword(identifier, password);
    setSubmitting(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    sessionStorage.removeItem("shine_bookshop_reset_identifier");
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
