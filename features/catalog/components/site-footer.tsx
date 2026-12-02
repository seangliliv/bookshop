"use client";

import type { CatalogState, UpdateCatalogState } from "../types";

const QUICK_LINKS = [
  "Shop All Books",
  "New Releases",
  "Fiction",
  "Non-Fiction",
  "Khmer Literature & History",
  "Academic & Reference",
];

const SERVICE_LINKS = [
  "KHQR Payment Guide",
  "Delivery Info (Phnom Penh & Provinces)",
  "FAQs",
  "Order Tracking",
  "Return & Refund Policy",
];

export function SiteFooter({
  state,
  update,
}: {
  state: CatalogState;
  update: UpdateCatalogState;
}) {
  function subscribe(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state.email.includes("@")) {
      update("note", "You are on the Literary Gazette list.");
      update("email", "");
    } else {
      update("note", "Enter an email address to subscribe.");
    }
  }

  return (
    <footer id="about">
      <div className="foot-grid">
        <div>
          <p className="foot-brand">Shine Book shop</p>
          <p>
            Cambodia&apos;s curated online bookstore with nationwide delivery and secure Bakong
            KHQR checkout. Preserving cultural memory, inspiring curious minds, and connecting
            readers from Phnom Penh to every province.
          </p>
          <div className="reg">⌂ Official Registered Bookstore in the Kingdom of Cambodia</div>
        </div>
        <div>
          <h4>Quick Links</h4>
          <ul>
            {QUICK_LINKS.map((item) => (
              <li key={item}><a href="#catalog">{item}</a></li>
            ))}
          </ul>
        </div>
        <div>
          <h4>Customer Service</h4>
          <ul>
            {SERVICE_LINKS.map((item) => (
              <li key={item}><a href="#about">{item}</a></li>
            ))}
          </ul>
        </div>
        <form className="gazette" onSubmit={subscribe}>
          <h4>Literary Gazette</h4>
          <p>Receive curated selections, author spotlights, and reading list recommendations weekly.</p>
          <input
            type="email"
            required
            placeholder="Your email address..."
            value={state.email}
            onChange={(event) => update("email", event.target.value)}
            aria-label="Email address"
          />
          <button type="submit">Subscribe</button>
        </form>
      </div>
      <div className="trust">
        <div className="trust-pills">
          <b>PAYMENT &amp; TRUST:</b>
          <span className="kh">Bakong KHQR</span>
          <span>ABA Bank</span>
          <span>Wing Bank</span>
          <span>ACLEDA Bank</span>
          <span>Canadia Bank</span>
          <span>TrueMoney</span>
        </div>
        <span>Phnom Penh, Cambodia</span>
      </div>
      <div className="legal">
        <span>© 2024 Shine Book shop Cambodia. All rights reserved.</span>
        <nav>
          <a href="#about">Terms of Service</a>
          <a href="#about">Privacy Policy</a>
        </nav>
      </div>
    </footer>
  );
}
