"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ApiError,
  Cart,
  getCart,
  removeCartItem,
  updateCartItem,
} from "@/lib/api";
import { formatMoney } from "@/lib/money";

export default function CartPage() {
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    getCart()
      .then((result) => {
        if (!cancelled) setCart(result);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(messageFor(err));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function changeQty(bookId: string, qty: number, available: number) {
    const next = Math.min(Math.max(qty, 1), Math.max(available, 1));
    setBusyId(bookId);
    setError(null);
    try {
      setCart(await updateCartItem(bookId, next));
    } catch (err: unknown) {
      setError(messageFor(err));
    } finally {
      setBusyId(null);
    }
  }

  async function remove(bookId: string) {
    setBusyId(bookId);
    setError(null);
    try {
      await removeCartItem(bookId);
      setCart(await getCart());
    } catch (err: unknown) {
      setError(messageFor(err));
    } finally {
      setBusyId(null);
    }
  }

  if (loading) return <p className="text-ink/70">Loading cart…</p>;

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-4xl">Cart</h1>
      {error ? <p className="text-ink/80">{error}</p> : null}
      {!error && cart && cart.items.length === 0 ? (
        <div className="rounded border border-dashed border-line bg-card px-4 py-8">
          <h2 className="font-serif text-2xl">Your cart is empty</h2>
          <Link href="/" className="mt-3 inline-block text-accent underline">
            Browse books
          </Link>
        </div>
      ) : null}
      {cart && cart.items.length > 0 ? (
        <>
          <ul className="divide-y divide-line rounded border border-line bg-card">
            {cart.items.map((item) => (
              <li
                key={item.book_id}
                className="flex flex-wrap items-center justify-between gap-4 px-4 py-4"
              >
                <div>
                  <Link
                    href={`/books/${item.book_id}`}
                    className="font-serif text-xl hover:text-accent"
                  >
                    {item.title}
                  </Link>
                  <p className="text-sm text-ink/70">
                    {formatMoney(item.unit_price_amount, item.currency)} each ·{" "}
                    {item.available} available
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <label className="text-sm">
                    Qty
                    <input
                      type="number"
                      min={1}
                      max={Math.max(item.available, 1)}
                      value={item.qty}
                      disabled={busyId === item.book_id}
                      onChange={(event) =>
                        changeQty(
                          item.book_id,
                          Number(event.target.value) || 1,
                          item.available,
                        )
                      }
                      className="ml-2 w-16 rounded border border-line px-2 py-1"
                    />
                  </label>
                  <span className="w-24 text-right text-sm">
                    {formatMoney(item.line_total_amount, item.currency)}
                  </span>
                  <button
                    type="button"
                    onClick={() => remove(item.book_id)}
                    disabled={busyId === item.book_id}
                    className="text-sm text-accent underline"
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <p className="text-lg">
            Subtotal{" "}
            <span className="font-medium">
              {formatMoney(cart.subtotal_amount, cart.currency)}
            </span>
          </p>
          <Link
            href="/checkout"
            className="inline-block rounded bg-ink px-4 py-2 text-paper"
          >
            Go to checkout
          </Link>
        </>
      ) : null}
    </div>
  );
}

function messageFor(err: unknown): string {
  if (err instanceof ApiError && err.status === 401) {
    return "Sign in on the API to see this cart.";
  }
  if (err instanceof ApiError) return err.message;
  return "Could not load the cart.";
}
