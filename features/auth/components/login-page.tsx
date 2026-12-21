"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { loginAccount } from "../lib/auth-api";
import { AuthLayout } from "./auth-layout";
import { SocialAuthActions } from "./social-auth-actions";

export function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email") || "");
    const password = String(data.get("password") || "");

    setSubmitting(true);
    const result = await loginAccount(email, password);
    setSubmitting(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    router.push("/");
  }

  return (
    <AuthLayout variant="login" title="Sign In to Shine Book Shop" subtitle="Access your reading vault, saved orders, and reader perks.">
      <SocialAuthActions mode="login" />
      <div className="auth-divider"><span />OR CONTINUE WITH EMAIL / PHONE<span /></div>
      <form className="auth-form" onSubmit={submit}>
        <label>
          Email or Cambodia Phone Number
          <div className="auth-input-with-icon">
            <span>@</span>
            <input name="email" type="text" autoComplete="email" placeholder="+855 12 345 678 or sophea@haven.kh" required />
          </div>
        </label>
        <label>
          <span className="auth-label-row"><span>Password</span><Link href="/forgot-password">Forgot password?</Link></span>
          <div className="auth-input-with-icon">
            <span>♙</span>
            <input name="password" type="password" autoComplete="current-password" placeholder="Enter your confidential password" required />
          </div>
        </label>
        <div className="auth-options">
          <label className="auth-checkbox">
            <input type="checkbox" name="remember" />
            Remember me
          </label>
        </div>
        {error ? <p className="auth-error" role="alert">{error}</p> : null}
        <button className="auth-submit" type="submit" disabled={submitting}>
          {submitting ? "Signing in…" : "Sign in to my account →"}
        </button>
      </form>
      <p className="auth-switch">
        Don’t have a Book Haven account? <Link href="/register">Create an account / Join Reader Club ↗</Link>
      </p>
    </AuthLayout>
  );
}
