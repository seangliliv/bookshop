"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useCart } from "@/features/cart/cart-provider";
import { fetchBooks } from "@/features/catalog/lib/api";
import { formatMoney } from "@/features/catalog/lib/catalog";
import type { Book, CatalogState, UpdateCatalogState } from "@/features/catalog/types";
import { DEFAULT_CATALOG_STATE } from "@/features/catalog/data/books";
import { SiteNavigation } from "@/features/catalog/components/site-navigation";
import { SiteFooter } from "@/features/catalog/components/site-footer";

const DELIVERY_OPTIONS = [
  { id: "express", name: "Phnom Penh Express (Same Day)", detail: "Order before 2:00 PM for same-day courier delivery", fee: 6000, badge: "RECOMMENDED" },
  { id: "standard", name: "Standard Provincial Delivery (2–5 Days)", detail: "Reliable partner courier to provinces", fee: 10000 },
  { id: "pickup", name: "Store Pickup (BKK1 Flagship Bookstore)", detail: "Ready within 2 hours; Collect at Street 310", fee: 0 },
] as const;

export function CheckoutPage() {
  const router = useRouter();
  const { items, isLoaded } = useCart();
  const [books, setBooks] = useState<Book[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [deliveryMethod, setDeliveryMethod] = useState<(typeof DELIVERY_OPTIONS)[number]["id"]>("express");
  const [promoInput, setPromoInput] = useState("");
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoMessage, setPromoMessage] = useState("");
  const [footerState, setFooterState] = useState<CatalogState>(DEFAULT_CATALOG_STATE);

  const updateFooter: UpdateCatalogState = (key, value) => {
    setFooterState((current) => ({ ...current, [key]: value }));
  };

  useEffect(() => {
    const controller = new AbortController();
    fetchBooks(controller.signal)
      .then(setBooks)
      .catch(() => setBooks([]))
      .finally(() => setCatalogLoading(false));
    return () => controller.abort();
  }, []);

  const cartLines = useMemo(
    () =>
      items.flatMap((line) => {
        const book = books.find((item) => item.id === line.bookId);
        return book ? [{ ...line, book }] : [];
      }),
    [items, books],
  );

  const subtotal = cartLines.reduce((total, line) => total + line.book.price * line.quantity, 0);
  const deliveryFee = DELIVERY_OPTIONS.find((option) => option.id === deliveryMethod)?.fee ?? 0;
  const discount = promoApplied ? 20000 : 0;
  const total = Math.max(0, subtotal - discount + deliveryFee);

  function applyPromo() {
    if (promoInput.trim().toUpperCase() === "SAVE5") {
      setPromoApplied(true);
      setPromoMessage("Promo code applied.");
    } else {
      setPromoApplied(false);
      setPromoMessage("That promo code is not valid.");
    }
  }

  function submitCheckout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;

    const data = new FormData(form);
    sessionStorage.setItem("shine-checkout", JSON.stringify({
      customer: Object.fromEntries(data.entries()),
      deliveryMethod,
      subtotal,
      discount,
      deliveryFee,
      total,
      items: cartLines.map(({ book, quantity }) => ({ bookId: book.id, title: book.title, price: book.price, quantity })),
    }));
    router.push("/payment");
  }

  if (!isLoaded || catalogLoading) {
    return <><SiteNavigation /><main className="checkout-page"><p>Loading checkout…</p></main></>;
  }

  if (cartLines.length === 0) {
    return (
      <>
        <SiteNavigation />
        <main className="checkout-page">
          <section className="checkout-empty">
            <h1>Your cart is empty</h1>
            <p>Add a book to your cart before continuing to checkout.</p>
            <Link className="checkout-primary" href="/">Browse books</Link>
          </section>
        </main>
        <SiteFooter state={footerState} update={updateFooter} />
      </>
    );
  }

  return (
    <>
      <SiteNavigation />
      <main className="checkout-page">
        <nav className="checkout-stepper" aria-label="Checkout progress">
          <Link className="checkout-step complete" href="/cart"><span>✓</span><div><small>STEP 01</small><strong>Cart</strong></div></Link>
          <i />
          <div className="checkout-step active"><span>2</span><div><small>STEP 02</small><strong>Checkout &amp; Delivery</strong></div></div>
          <i />
          <div className="checkout-step"><span>3</span><div><small>STEP 03</small><strong>Bakong KHQR Payment</strong></div></div>
        </nav>

        <form className="checkout-layout" onSubmit={submitCheckout}>
          <div className="checkout-main">
            <section className="checkout-section">
              <div className="checkout-section-title"><span>01</span><h2>Customer Information</h2><small>Required</small></div>
              <div className="checkout-fields checkout-contact">
                <label><span>Full Name</span><input name="fullName" type="text" autoComplete="name" defaultValue="Sophina Chan" required /></label>
                <label><span>Phone Number <small>(Cambodia)</small></span><div className="checkout-phone"><b>+855</b><input name="phone" type="tel" defaultValue="12 345 678" required /></div></label>
                <label><span>Email Address</span><input name="email" type="email" autoComplete="email" defaultValue="sophina.chan@example.com" required /></label>
              </div>
            </section>

            <section className="checkout-section">
              <div className="checkout-section-title"><span>02</span><h2>Delivery Address</h2><small>◎ Kingdom of Cambodia</small></div>
              <div className="checkout-fields checkout-address">
                <label><span>Province / City</span><select name="province" defaultValue="Phnom Penh"><option>Phnom Penh</option><option>Siem Reap</option><option>Kandal</option><option>Battambang</option></select></label>
                <label><span>District / Khan</span><select name="district" defaultValue="Khan Chamkarmon"><option>Khan Chamkarmon</option><option>Khan Daun Penh</option><option>Khan Sen Sok</option></select></label>
                <label><span>Commune / Sangkat</span><select name="commune" defaultValue="Sangkat Boeung Keng Kang"><option>Sangkat Boeung Keng Kang</option><option>Sangkat Tonle Bassac</option><option>Sangkat Olympic</option></select></label>
                <label><span>Village / Phum</span><select name="village" defaultValue="Phum 3"><option>Phum 3</option><option>Phum 1</option><option>Phum 2</option></select></label>
                <label className="checkout-span-2"><span>Detailed Street &amp; House Address</span><textarea name="address" rows={2} defaultValue="No. 42, Street 310, near Wat Lanka" required /></label>
                <label className="checkout-span-2"><span>Delivery Instructions <small>(Optional)</small></span><textarea name="deliveryNotes" rows={2} defaultValue="Please call upon arrival at the gate." /></label>
              </div>
            </section>

            <section className="checkout-section">
              <div className="checkout-section-title"><span>03</span><h2>Delivery Method</h2><small>SAME-DAY DELIVERY</small></div>
              <div className="checkout-delivery-options">
                {DELIVERY_OPTIONS.map((option) => (
                  <label className={deliveryMethod === option.id ? "delivery-option selected" : "delivery-option"} key={option.id}>
                    <input type="radio" name="deliveryMethod" value={option.id} checked={deliveryMethod === option.id} onChange={() => setDeliveryMethod(option.id)} />
                    <span className="delivery-option-copy"><strong>{option.name}</strong>{"badge" in option ? <em>{option.badge}</em> : null}<small>{option.detail}</small></span>
                    <b>{option.fee === 0 ? "Free" : formatMoney(option.fee)}</b>
                  </label>
                ))}
              </div>
            </section>

            <section className="checkout-section">
              <div className="checkout-section-title"><span>04</span><h2>Payment Method</h2><small>INSTANT VERIFICATION</small></div>
              <label className="checkout-payment">
                <input type="radio" name="paymentMethod" value="bakong-khqr" defaultChecked />
                <span><strong>Bakong KHQR (Instant QR Payment)</strong><small>Scan and pay instantly with zero transaction fees using supported Cambodian banking apps: ABA Bank, ACLEDA, Wing, Sathapana, Canadia, or Bakong App.</small></span>
              </label>
              <div className="checkout-banks" aria-label="Supported banking apps"><b>ABA Bank</b><b>ACLEDA</b><b>Wing</b><b>Sathapana</b><b>Canadia</b><b>Bakong App</b></div>
            </section>
          </div>

          <aside className="checkout-summary">
            <div className="checkout-summary-heading"><h2>Order Summary</h2><small>{cartLines.length} items</small></div>
            <div className="checkout-lines">
              {cartLines.map(({ book, quantity }) => (
                <div className="checkout-line" key={book.id}>
                  <div className="checkout-cover"><img src={book.cover} alt="" style={book.crop} /></div>
                  <div><strong>{book.title}</strong><small>Qty: {quantity}</small></div>
                  <strong>{formatMoney(book.price * quantity)}</strong>
                </div>
              ))}
            </div>
            <div className="checkout-promo">
              <input aria-label="Promo code" value={promoInput} onChange={(event) => setPromoInput(event.target.value)} placeholder="Promo code" />
              <button type="button" onClick={applyPromo}>Apply</button>
            </div>
            {promoMessage ? <p className="checkout-promo-message" role="status">{promoMessage}</p> : null}
            <div className="checkout-totals">
              <div><span>Subtotal</span><strong>{formatMoney(subtotal)}</strong></div>
              {promoApplied ? <div><span>Promo Discount</span><strong>−{formatMoney(discount)}</strong></div> : null}
              <div><span>{DELIVERY_OPTIONS.find((option) => option.id === deliveryMethod)?.name}</span><strong>{deliveryFee === 0 ? "Free" : formatMoney(deliveryFee)}</strong></div>
              <div className="checkout-total"><span>Total Amount</span><strong>{formatMoney(total)}</strong></div>
            </div>
            <button className="checkout-submit" type="submit">Place Order · {formatMoney(total)} →</button>
            <p className="checkout-security">▣ Encrypted checkout • Instant KHQR verification</p>
          </aside>
        </form>
      </main>
      <SiteFooter state={footerState} update={updateFooter} />
    </>
  );
}
