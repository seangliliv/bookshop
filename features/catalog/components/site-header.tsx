"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { CatalogState, Category, UpdateCatalogState } from "../types";
import { useCart } from "@/features/cart/cart-provider";
import { fetchProfile } from "@/features/auth/lib/auth-api";
import { BagIcon } from "./catalog-icons";

export function SiteHeader({
  state,
  update,
  departments,
}: {
  state: CatalogState;
  update: UpdateCatalogState;
  departments: Category[];
}) {
  const { itemCount } = useCart();
  const [signedInEmail, setSignedInEmail] = useState("");

  useEffect(() => {
    fetchProfile().then((result) => {
      if (result.ok && typeof result.profile?.email === "string") {
        setSignedInEmail(result.profile.email);
      }
    });
  }, []);

  return (
    <>
      <div className="topbar">
        <span className="soft">⌂ Nationwide Delivery</span>
        <span className="promo">
          Free delivery across Phnom Penh on orders over $25 | Instant payment with Bakong KHQR
        </span>
        <span className="pill">
          <b>USD</b> <span className="dim">/</span> <span className="soft">KHR (៛)</span>
        </span>
        <span className="lang">
          <b>EN</b> <span className="dim">|</span> <span className="soft khmer">ខ្មែរ</span>
        </span>
      </div>
      <header className="nav">
        <a className="brand" href="/">
          <strong>Shine Book shop</strong>
          <span>PHNOM PENH</span>
        </a>
        <form
          className="search"
          onSubmit={(event) => {
            event.preventDefault();
            update("query", state.headerQuery);
            update("page", 1);
          }}
        >
          <select
            aria-label="Search department"
            value={state.deptFilters ? state.department : "all"}
            onChange={(event) => {
              const department = event.target.value;
              update("department", department);
              update("deptFilters", department !== "all");
              update("page", 1);
            }}
          >
            <option value="all">All Categories</option>
            {departments.map((department) => (
              <option key={department.name}>{department.name}</option>
            ))}
          </select>
          <input
            aria-label="Search titles, authors, ISBN"
            placeholder="Search titles, authors, ISBN..."
            value={state.headerQuery}
            onChange={(event) => update("headerQuery", event.target.value)}
          />
          <button className="icon-btn" type="submit" aria-label="Search">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
              <circle cx="7" cy="7" r="4.5" stroke="#44474d" strokeWidth="1.4" />
              <path d="M10.5 10.5 14 14" stroke="#44474d" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
          </button>
        </form>
        <nav className="links" aria-label="Primary">
          <a href="/" aria-current="page">Home</a>
          <a href="#departments">Categories</a>
          <a href="#catalog">Best Sellers</a>
          <a href="#about">About</a>
        </nav>
        <div className="tools">
          <button className="icon-btn" aria-label="Wishlist" type="button">♡</button>
          <a className="bag" href="/cart" aria-label={`Cart, ${itemCount} items`}>
            <BagIcon />
            <span className="badge">{itemCount}</span>
          </a>
          <Link className="member" href="/profile" aria-label="Open account profile">
            <span>
              <b>{signedInEmail ? "My Account" : "Guest"}</b>
              <small>{signedInEmail || "Sign in / Sign up"}</small>
            </span>
            ▾
          </Link>
        </div>
      </header>
    </>
  );
}
