"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { fetchProfile, logoutAccount } from "../lib/auth-api";

type Profile = {
  id?: number;
  email?: string;
  email_verified?: boolean;
  created_at?: string;
};

declare global {
  interface Window {
    TelegramProfileCallback?: (user: Record<string, unknown>) => void;
  }
}

export function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [telegramMessage, setTelegramMessage] = useState("");
  const [telegramBusy, setTelegramBusy] = useState(false);
  const botUsername = process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME;

  useEffect(() => {
    fetchProfile().then((result) => {
      setLoading(false);
      if (!result.ok) {
        setError(result.message);
        return;
      }
      setProfile(result.profile as Profile);
    });
  }, []);

  async function logout() {
    setLoggingOut(true);
    await logoutAccount();
    router.push("/login");
  }

  async function unlinkTelegram() {
    setTelegramBusy(true);
    setTelegramMessage("");
    try {
      const response = await fetch("/api/auth/telegram/unlink", {
        method: "POST",
        headers: { "content-type": "application/json" },
        credentials: "include",
      });
      const payload = await response.json().catch(() => ({}));
      setTelegramMessage(response.ok ? "Telegram account unlinked." : payload.detail || payload.message || "Unable to unlink Telegram.");
    } catch {
      setTelegramMessage("Unable to reach the authentication service.");
    } finally {
      setTelegramBusy(false);
    }
  }

  useEffect(() => {
    if (!profile || !botUsername) return;
    window.TelegramProfileCallback = async (user) => {
      setTelegramBusy(true);
      setTelegramMessage("");
      try {
        const response = await fetch("/api/auth/telegram/link", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(user),
          credentials: "include",
        });
        const payload = await response.json().catch(() => ({}));
        setTelegramMessage(response.ok ? "Telegram account linked." : payload.detail || payload.message || "Unable to link Telegram.");
      } catch {
        setTelegramMessage("Unable to reach the authentication service.");
      } finally {
        setTelegramBusy(false);
      }
    };
    const container = document.getElementById("telegram-profile-login");
    if (!container) return;
    container.innerHTML = "";
    const script = document.createElement("script");
    script.src = "https://telegram.org/js/telegram-widget.js?22";
    script.async = true;
    script.setAttribute("data-telegram-login", botUsername);
    script.setAttribute("data-size", "large");
    script.setAttribute("data-onauth", "TelegramProfileCallback(user)");
    script.setAttribute("data-request-access", "write");
    container.appendChild(script);
  }, [profile, botUsername]);

  return (
    <main className="profile-page">
      <Link className="profile-back" href="/">← Back to shop</Link>
      <section className="profile-card">
        <div className="profile-heading">
          <div className="profile-avatar">✦</div>
          <div>
            <p className="profile-eyebrow">Reader account</p>
            <h1>{profile ? profile.email || "My profile" : "Guest profile"}</h1>
          </div>
        </div>

        {loading ? <p className="profile-status" role="status">Loading account information…</p> : null}

        {!loading && !profile ? (
          <div className="profile-guest">
            <h2>You are not signed in</h2>
            <p>Sign in to view your account details, or create an account to join the reader community.</p>
            {error ? <p className="profile-note" role="alert">{error}</p> : null}
            <div className="profile-actions">
              <Link className="profile-primary" href="/login">Sign in</Link>
              <Link className="profile-secondary" href="/register">Sign up</Link>
            </div>
          </div>
        ) : null}

        {profile ? (
          <>
            <dl className="profile-details">
              <div><dt>Email address</dt><dd>{profile.email || "Not available"}</dd></div>
              <div><dt>Email verification</dt><dd>{profile.email_verified ? "Verified" : "Not verified"}</dd></div>
              {profile.id !== undefined ? <div><dt>Account ID</dt><dd>{profile.id}</dd></div> : null}
              {profile.created_at ? (
                <div>
                  <dt>Member since</dt>
                  <dd>{new Date(profile.created_at).toLocaleString()}</dd>
                </div>
              ) : null}
            </dl>
            <section className="profile-telegram">
              <h2>Telegram account</h2>
              {botUsername ? (
                <div id="telegram-profile-login" />
              ) : (
                <p className="profile-note">Configure NEXT_PUBLIC_TELEGRAM_BOT_USERNAME to enable linking.</p>
              )}
              <button className="profile-secondary" type="button" onClick={unlinkTelegram} disabled={telegramBusy}>
                {telegramBusy ? "Processing…" : "Unlink Telegram"}
              </button>
              {telegramMessage ? <p className="profile-note" role="status">{telegramMessage}</p> : null}
            </section>
            <div className="profile-actions">
              <Link className="profile-secondary" href="/orders">View orders</Link>
              <button className="profile-danger" type="button" onClick={logout} disabled={loggingOut}>
                {loggingOut ? "Signing out…" : "Sign out"}
              </button>
            </div>
          </>
        ) : null}
      </section>
    </main>
  );
}
