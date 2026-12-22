import Link from "next/link";
import type { ReactNode } from "react";

export type AuthVariant = "login" | "register" | "recovery";

const panelContent: Record<AuthVariant, { eyebrow: string; title: string; copy: string }> = {
  login: {
    eyebrow: "Reader Club Privileges",
    title: "Welcome back, esteemed reader.",
    copy: "Rekindle your literary sanctuary in Phnom Penh. Your shelves, annotations, and provincial dispatches await.",
  },
  register: {
    eyebrow: "Chapter I · Induction",
    title: "Join the Phnom Penh Reader Club",
    copy: "Step into an intentional sanctuary for literature enthusiasts, researchers, and bibliophiles across the Kingdom.",
  },
  recovery: {
    eyebrow: "Account recovery · Literary sanctuary",
    title: "Secure Account Recovery",
    copy: "Regain access to your personal reading vault, saved wishlists, and seamless Bakong KHQR checkout for nationwide literary dispatches.",
  },
};

export function AuthLayout({
  children,
  title,
  subtitle,
  variant,
}: {
  children: ReactNode;
  title: string;
  subtitle: string;
  variant: AuthVariant;
}) {
  const panel = panelContent[variant];

  return (
    <main className="auth-page">
      <div className="topbar auth-topbar">
        <span className="soft">⌂ Nationwide Delivery</span>
        <span className="promo">Free delivery across Phnom Penh on orders over $25 | Instant payment with Bakong KHQR</span>
        <span className="pill"><b>USD</b> <span className="dim">/</span> <span className="soft">KHR (៛)</span></span>
        <span className="lang"><b>EN</b> <span className="dim">|</span> <span className="soft khmer">ខ្មែរ</span></span>
      </div>
      <header className="nav auth-nav">
        <Link className="brand" href="/">
          <strong>Shine Book Shop</strong>
          <span>PHNOM PENH</span>
        </Link>
        <div className="auth-nav-search">All Categories <span>Search titles, authors, ISBN⌕</span></div>
        <nav className="links" aria-label="Primary">
          <Link href="/">Home</Link>
          <a href="/#departments">Categories</a>
          <a href="/#catalog">Best Sellers</a>
          <a href="/#about">About</a>
        </nav>
        <div className="tools auth-tools"><span>♡</span><span>🛍</span><span className="auth-member">Sophea C.⌄</span></div>
      </header>

      <nav className="auth-breadcrumb" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        {variant === "recovery" ? <><span>›</span><Link href="/login">Sign In</Link><span>›</span><strong>Security Recovery</strong></> : <><span>›</span><strong>{variant === "login" ? "Sign In" : "Reader Registration"}</strong></>}
      </nav>

      <div className={`auth-layout auth-layout-${variant}`}>
        <aside className="auth-story">
          <p>{panel.eyebrow}</p>
          <h2>{variant === "recovery" ? panel.title : panel.title}</h2>
          <p className="auth-story-copy">{panel.copy}</p>
          {variant !== "recovery" ? (
            <>
              <div className="auth-story-image" role="img" aria-label="A quiet bookstore reading room" />
              {variant === "register" ? (
                <div className="auth-benefits">
                  <b>10% Welcome Voucher</b>
                  <span>Instant credit for your inaugural consignment.</span>
                  <b>The Literary Gazette</b>
                  <span>Weekly private bulletins covering rare archives.</span>
                </div>
              ) : (
                <ul className="auth-perks">
                  <li><b>Synchronized Wishlists</b><span>Seamless bookmarking across mobile, tablet, and reading desk.</span></li>
                  <li><b>Cambodian Rare Archive Access</b><span>Early reservation keys for limited Angkorian prints.</span></li>
                </ul>
              )}
            </>
          ) : (
            <div className="auth-recovery-path">
              <b>Authentication pathway</b>
              <ol><li>Identify Account</li><li>SMS / Telegram OTP</li><li>Set New Password</li></ol>
            </div>
          )}
        </aside>

        <section className="auth-card">
          <header className="auth-card-header">
            <h1>{title}</h1>
            <p>{subtitle}</p>
          </header>
          {children}
        </section>
      </div>

      <footer className="auth-footer">
        <span>▱ Book Haven Sanctuary · Sangkat Boeung Keng Kang I, Khan BKK, Phnom Penh</span>
        <span>Customer Concierge · Telegram Support · Security FAQ</span>
      </footer>
    </main>
  );
}
