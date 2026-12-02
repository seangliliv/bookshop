"use client";

import Link from "next/link";
import { BOOKS } from "@/features/catalog/data/books";
import { formatMoney } from "@/features/catalog/lib/catalog";
import { useCart } from "../cart-provider";

export default function CartPage() {
  const { items, isLoaded, storageError, setQuantity, removeItem } = useCart();

  if (!isLoaded) {
    return (
      <main className="cart-page">
        <h1>Your shopping bag</h1>
        <p>Loading your cart…</p>
      </main>
    );
  }

  const cartLines = items.flatMap((line) => {
    const book = BOOKS.find((item) => item.id === line.bookId);
    return book ? [{ ...line, book }] : [];
  });
  const subtotal = cartLines.reduce((total, line) => total + line.book.price * line.quantity, 0);

  return (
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
                      disabled={quantity <= 1}
                      onClick={() => setQuantity(book.id, quantity - 1)}
                    >
                      −
                    </button>
                    <span>{quantity}</span>
                    <button
                      type="button"
                      aria-label={`Increase ${book.title} quantity`}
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
            <p>Checkout and Bakong KHQR payment will be available soon.</p>
          </aside>
        </div>
      )}
    </main>
  );
}
