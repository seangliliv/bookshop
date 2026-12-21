"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function SocialAuthActions({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const [provider, setProvider] = useState("");
  const [message, setMessage] = useState("");

  async function continueWith(providerName: "Google" | "Telegram") {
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

  return (
    <div>
      <div className="auth-social">
        <button type="button" disabled={Boolean(provider)} onClick={() => void continueWith("Google")}>
          <b>G</b> {mode === "login" ? "Google" : "Register with Google"}
        </button>
        <button type="button" disabled={Boolean(provider)} onClick={() => void continueWith("Telegram")}>
          <b>➤</b> {mode === "login" ? "Telegram" : "Telegram Quick Sign-up"}
        </button>
      </div>
      {provider ? <p className="auth-provider-status" role="status">{message || `Connecting to ${provider} demo…`}</p> : null}
    </div>
  );
}
