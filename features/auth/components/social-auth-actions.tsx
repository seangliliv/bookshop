"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

declare global {
  interface Window {
    TelegramLoginCallback?: (user: Record<string, unknown>) => void;
  }
}

export function SocialAuthActions({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const [provider, setProvider] = useState("");
  const [message, setMessage] = useState("");
  const botUsername = process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME;

  async function continueWith(providerName: "Google") {
    setProvider(providerName);
    setMessage("");
    await new Promise((resolve) => window.setTimeout(resolve, 450));
    localStorage.setItem(
      "shine_bookshop_demo_session",
      JSON.stringify({ name: `${providerName} demo reader`, email: `${providerName.toLowerCase()}@demo.local`, provider: providerName }),
    );
    setMessage(`${providerName} demo ${mode} complete.`);
    window.setTimeout(() => router.push("/"), 650);
  }

  useEffect(() => {
    if (!botUsername) return;
    window.TelegramLoginCallback = async (user) => {
      setProvider("Telegram");
      setMessage("Connecting Telegram...");
      try {
        const response = await fetch("/api/auth/telegram/login", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(user),
          credentials: "include",
        });
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) {
          setMessage(payload.detail || payload.message || "Telegram login failed.");
          return;
        }
        setMessage("Telegram login complete.");
        window.setTimeout(() => router.push("/"), 650);
      } catch {
        setMessage("Unable to reach the authentication service.");
      }
    };

    const container = document.getElementById("telegram-login-container");
    if (!container) return;
    container.querySelectorAll("iframe, script").forEach((element) => element.remove());
    const script = document.createElement("script");
    script.src = "https://telegram.org/js/telegram-widget.js?22";
    script.async = true;
    script.setAttribute("data-telegram-login", botUsername);
    script.setAttribute("data-size", "medium");
    script.setAttribute("data-radius", "12");
    script.setAttribute("data-onauth", "TelegramLoginCallback(user)");
    script.setAttribute("data-request-access", "write");
    container.appendChild(script);
  }, [botUsername, router]);

  return (
    <div>
      <div className="auth-social">
        <button className="auth-google" type="button" disabled={Boolean(provider)} onClick={() => void continueWith("Google")}>
          <svg className="auth-google-icon" viewBox="0 0 18 18" aria-hidden="true">
            <path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.26-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.71-1.57 2.68-3.89 2.68-6.62Z" />
            <path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.8.54-1.84.86-3.04.86-2.34 0-4.32-1.58-5.03-3.71H.96v2.33A9 9 0 0 0 9 18Z" />
            <path fill="#FBBC05" d="M3.97 10.71A5.41 5.41 0 0 1 3.68 9c0-.59.1-1.16.29-1.71V4.96H.96A9 9 0 0 0 0 9c0 1.45.35 2.82.96 4.04l3.01-2.33Z" />
            <path fill="#EA4335" d="M9 3.58c1.32 0 2.5.45 3.44 1.34l2.58-2.58A8.65 8.65 0 0 0 9 0 9 9 0 0 0 .96 4.96l3.01 2.33C4.68 5.16 6.66 3.58 9 3.58Z" />
          </svg>
          Google
        </button>
        {botUsername ? (
          <div id="telegram-login-container" className="auth-telegram-widget">
            <span className="auth-telegram-custom" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M21.5 3.2 2.7 10.4c-1.3.5-1.3 1.2-.2 1.5l4.8 1.5 1.8 5.5c.2.6.1.8.8.8.5 0 .8-.2 1.1-.5l2.6-2.5 5.4 4c1 .6 1.7.3 2-.9l3.6-17c.4-1.5-.6-2.1-2.1-1.5Zm-3.1 3.3-10 9.1-.4 4-1.8-5.5 12.2-7.6Z" fill="currentColor" />
              </svg>
              {mode === "login" ? "Log in with Telegram" : "Register with Telegram"}
            </span>
          </div>
        ) : (
          <button type="button" disabled onClick={() => undefined}>
            <b>➤</b> Telegram Login (configure bot)
          </button>
        )}
      </div>
      {provider ? <p className="auth-provider-status" role="status">{message || `Connecting to ${provider} demo…`}</p> : null}
    </div>
  );
}
