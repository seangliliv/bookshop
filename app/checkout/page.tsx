"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ApiError, Cart, getCart } from "@/lib/api";
import { formatMoney } from "@/lib/money";

export default function CheckoutPage() {
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    getCart()
      .then((result) => {
        if (!cancelled) setCart(result);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 401) {
          setError("Sign in on the API to review checkout.");
        } else if (err instanceof ApiError) {
          setError(err.message);
        } else {
          setError("Could not load the checkout review.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) return <p className="text-ink/70">Loading checkout…</p>;

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-4xl">Checkout</h1>
      <p className="max-w-xl text-ink/70">
        Review the cart snapshot. Placing the order, and any KHQR, stays on the
        API in a later step. This page does not create a payment.
      </p>
      {error ? <p>{error}</p> : null}
      {!error && cart && cart.items.length === 0 ? (
        <div className="rounded border border-dashed border-line bg-card px-4 py-8">
          <h2 className="font-serif text-2xl">Nothing to check out</h2>
          <Link href="/cart" className="mt-3 inline-block text-accent underline">
            Back to cart
          </Link>
        </div>
      ) : null}
      {cart && cart.items.length > 0 ? (
        <section className="rounded border border-line bg-card p-4">
          <h2 className="font-serif text-2xl">Order review</h2>
          <ul className="mt-4 divide-y divide-line">
            {cart.items.map((item) => (
              <li
                key={item.book_id}
                className="flex justify-between gap-4 py-3 text-sm"
              >
                <span>
                  {item.title} × {item.qty}
                </span>
                <span>
                  {formatMoney(item.line_total_amount, item.currency)}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-lg">
            Total{" "}
            {formatMoney(cart.subtotal_amount, cart.currency)}
          </p>
          <button
            type="button"
            disabled
            className="mt-4 rounded bg-ink px-4 py-2 text-paper opacity-50"
          >
            Confirm order
          </button>
          <p className="mt-2 text-sm text-ink/60">
            Confirm stays disabled until the API accepts orders.
          </p>
        </section>
      ) : null}
    </div>
  );
}
