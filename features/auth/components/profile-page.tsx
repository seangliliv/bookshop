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

export function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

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
