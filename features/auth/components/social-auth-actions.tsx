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
    container.innerHTML = "";
    const script = document.createElement("script");
    script.src = "https://telegram.org/js/telegram-widget.js?22";
    script.async = true;
    script.setAttribute("data-telegram-login", botUsername);
    script.setAttribute("data-size", "large");
    script.setAttribute("data-onauth", "TelegramLoginCallback(user)");
    script.setAttribute("data-request-access", "write");
    container.appendChild(script);
  }, [botUsername, router]);

  return (
    <div>
      <div className="auth-social">
        <button type="button" disabled={Boolean(provider)} onClick={() => void continueWith("Google")}>
          <b>G</b> {mode === "login" ? "Google" : "Register with Google"}
        </button>
        {botUsername ? (
          <div id="telegram-login-container" />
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
