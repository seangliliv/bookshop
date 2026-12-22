"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { fetchBooks } from "@/features/catalog/lib/api";
import type { Book } from "@/features/catalog/types";
import { SiteNavigation } from "@/features/catalog/components/site-navigation";
import { formatMoney } from "@/features/catalog/lib/catalog";
import { useCart } from "../cart-provider";

const PROMO_CODES = {
  BOOK10: { type: "percentage", value: 10 },
  SAVE5: { type: "fixed", value: 20000, minimumSubtotal: 120000 },
} as const;

const FREE_DELIVERY_THRESHOLD = 100000;
const DELIVERY_FEE = 6000;

type PromoCode = keyof typeof PROMO_CODES;

function isPromoCode(code: string): code is PromoCode {
  return Object.hasOwn(PROMO_CODES, code);
}

export default function CartPage() {
  const { items, isLoaded, storageError, setQuantity, removeItem } = useCart();
  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<PromoCode | null>(null);
  const [promoMessage, setPromoMessage] = useState("");
  const [books, setBooks] = useState<Book[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    fetchBooks(controller.signal).then(setBooks).catch(() => setBooks([]));
    return () => controller.abort();
  }, []);

  if (!isLoaded) {
    return (
      <>
        <SiteNavigation />
        <main className="cart-page">
          <h1>Your shopping bag</h1>
          <p>Loading your cart…</p>
        </main>
      </>
    );
  }

  const cartLines = items.flatMap((line) => {
    const book = books.find((item) => item.id === line.bookId);
    return book ? [{ ...line, book }] : [];
  });
  const subtotal = cartLines.reduce((total, line) => total + line.book.price * line.quantity, 0);
  const promo = appliedPromo ? PROMO_CODES[appliedPromo] : null;
  const promoEligible =
    promo?.type !== "fixed" || subtotal >= promo.minimumSubtotal;
  const discount = !promo || !promoEligible
    ? 0
    : promo.type === "percentage"
      ? subtotal * (promo.value / 100)
      : promo.value;
  const isFreeDelivery = subtotal > FREE_DELIVERY_THRESHOLD;
  const deliveryFee = isFreeDelivery ? 0 : DELIVERY_FEE;
  const total = subtotal - discount + deliveryFee;

  function applyPromo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (!isPromoCode(code)) {
      setPromoMessage("That promo code isn’t valid.");
      return;
    }

    const selectedPromo = PROMO_CODES[code];
    if (
      selectedPromo.type === "fixed" &&
      subtotal < selectedPromo.minimumSubtotal
    ) {
      setPromoMessage(`This code applies to orders of ${formatMoney(selectedPromo.minimumSubtotal)} or more.`);
      return;
    }

    setAppliedPromo(code);
    setPromoInput(code);
    setPromoMessage(`${code} applied successfully.`);
  }

  function removePromo() {
    setAppliedPromo(null);
    setPromoMessage("Promo code removed.");
  }

  return (
    <>
      <SiteNavigation />
      <main className="cart-page">
        <div className="cart-heading">
          <div>
            <p className="kicker">YOUR SELECTION</p>
            <h1>Shopping bag</h1>
          </div>
          <Link className="cart-continue" href="/">Continue shopping</Link>
        </div>

        {storageError ? <p className="cart-error" role="alert">{storageError}</p> : null}

        {cartLines.length === 0 ? (
          <section className="cart-empty">
            <h2>Your bag is empty</h2>
            <p>Browse the catalog and add a book when you find something you love.</p>
            <Link className="cart-primary" href="/">Browse books</Link>
          </section>
        ) : (
          <div className="cart-layout">
            <section className="cart-items" aria-label="Items in your shopping bag">
              {cartLines.map(({ book, quantity }) => (
                <article className="cart-line" key={book.id}>
                  <div className="cart-cover">
                    <img src={book.cover} alt="" style={book.crop} />
                  </div>
                  <div className="cart-line-info">
                    <p className="cat">{book.category}</p>
                    <h2>{book.title}</h2>
                    <p className="author">{book.author}</p>
                    <strong className="cart-line-price">{formatMoney(book.price)}</strong>
                  </div>
                  <div className="cart-line-actions">
                    <div className="cart-quantity" aria-label={`Quantity for ${book.title}`}>
                      <button
                        type="button"
                        aria-label={`Decrease ${book.title} quantity`}
                        onClick={() => setQuantity(book.id, quantity - 1)}
                      >
                        −
                      </button>
                      <span>{quantity}</span>
                      <button
                        type="button"
                        aria-label={`Increase ${book.title} quantity`}
                        disabled={quantity >= 99}
                        onClick={() => setQuantity(book.id, quantity + 1)}
                      >
                        +
                      </button>
                    </div>
                    <button
                      className="cart-remove"
                      type="button"
                      onClick={() => removeItem(book.id)}
                    >
                      Remove
                    </button>
                  </div>
                  <strong className="cart-line-total">{formatMoney(book.price * quantity)}</strong>
                </article>
              ))}
            </section>

            <aside className="cart-summary">
              <h2>Order summary</h2>
              <div>
                <span>Subtotal</span>
                <strong>{formatMoney(subtotal)}</strong>
              </div>
              <form className="cart-promo-form" onSubmit={applyPromo}>
                <label htmlFor="cart-promo-code">Promo code</label>
                <div className="cart-promo-controls">
                  <input
                    id="cart-promo-code"
                    name="promoCode"
                    type="text"
                    autoComplete="off"
                    placeholder="Enter code"
                    value={promoInput}
                    onChange={(event) => {
                      setPromoInput(event.target.value);
                      setPromoMessage("");
                    }}
                  />
                  <button type="submit">Apply</button>
                </div>
                <p className="cart-promo-message" aria-live="polite">
                  {appliedPromo && !promoEligible
                    ? `${appliedPromo} requires an order of ${formatMoney(PROMO_CODES.SAVE5.minimumSubtotal)} or more.`
                    : promoMessage}
                </p>
              </form>
              {appliedPromo ? (
                <div className="cart-promo-applied">
                  <span>Discount ({appliedPromo})</span>
                  <strong>−{formatMoney(discount)}</strong>
                  <button type="button" onClick={removePromo}>Remove</button>
                </div>
              ) : null}
              <div className="cart-delivery-row">
                <span>Delivery</span>
                <strong>{isFreeDelivery ? "Free" : formatMoney(deliveryFee)}</strong>
              </div>
              <div className="cart-total">
                <span>Total</span>
                <strong>{formatMoney(total)}</strong>
              </div>
              <p className="cart-delivery-note">
                Free delivery across Phnom Penh on orders over ៛100,000.
              </p>
              <button
                className="cart-checkout"
                type="button"
                disabled
                aria-describedby="cart-checkout-status"
              >
                Proceed to Checkout
                <svg
                  aria-hidden="true"
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                >
                  <path
                    d="M3 8h10m-4-4 4 4-4 4"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
              <p id="cart-checkout-status">Checkout is not available yet.</p>
            </aside>
          </div>
        )}
      </main>
    </>
  );
}
