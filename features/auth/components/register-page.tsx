"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { registerAccount } from "../lib/auth-api";
import { AuthLayout } from "./auth-layout";
import { SocialAuthActions } from "./social-auth-actions";

export function RegisterPage() {
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const password = String(data.get("password") || "");
    const confirmPassword = String(data.get("confirmPassword") || "");

    if (!name || !email || !password) {
      setError("Please complete all fields.");
      return;
    }
    if (password.length < 12) {
      setError("Password must be at least 12 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    const phone = String(data.get("phone") || "").trim();
    const result = await registerAccount(name, email, password, phone);
    setSubmitting(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setMessage(result.message);
  }

  return (
    <AuthLayout variant="register" title="Create Your Reader Account" subtitle="Join our curated literary community in just a minute. Already saved a cart? We will preserve your selections.">
      <SocialAuthActions mode="register" />
      <div className="auth-divider"><span />OR CREATE ACCOUNT WITH DETAILS<span /></div>
      <form className="auth-form" onSubmit={submit}>
        <label>
          Full Name *
          <input name="name" type="text" autoComplete="name" placeholder="Your name" required />
        </label>
        <label>
          Email Address *
          <input name="email" type="email" autoComplete="email" placeholder="you@example.com" required />
        </label>
        <label>
          Cambodia Mobile Phone *
          <input name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="+855 12 345 678" required />
        </label>
        <label>
          Password *
          <input name="password" type="password" autoComplete="new-password" placeholder="At least 12 characters" required />
        </label>
        <label>
          Confirm Password *
          <input name="confirmPassword" type="password" autoComplete="new-password" placeholder="Repeat your password" required />
        </label>
        {error ? <p className="auth-error" role="alert">{error}</p> : null}
        {message ? <p className="auth-success" role="status">{message}</p> : null}
        {message ? <Link className="auth-demo-link" href="/login">Continue to Sign In</Link> : null}
        <button className="auth-submit" type="submit" disabled={submitting}>
          {submitting ? "Creating account…" : "Create Account & Claim 10% Welcome Gift →"}
        </button>
      </form>
      <p className="auth-switch">
        Already have a Book Haven account? <Link href="/login">Sign in here ↗</Link>
      </p>
    </AuthLayout>
  );
}
