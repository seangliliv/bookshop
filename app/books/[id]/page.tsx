"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { addCartItem, ApiError, BookDetail, getBook } from "@/lib/api";
import { formatMoney } from "@/lib/money";

export default function BookPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const [book, setBook] = useState<BookDetail | null>(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    getBook(id)
      .then((result) => {
        if (!cancelled) setBook(result);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 404) {
          setError("This book is not in the catalog.");
        } else if (err instanceof ApiError) {
          setError(err.message);
        } else {
          setError("Could not load this book.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  async function onAdd(event: FormEvent) {
    event.preventDefault();
    if (!book) return;
    setPending(true);
    setNotice(null);
    try {
      await addCartItem(book.id, qty);
      setNotice("Added to your cart.");
    } catch (err: unknown) {
      if (err instanceof ApiError && err.status === 401) {
        setNotice("Sign in on the API to add this book to a cart.");
      } else if (err instanceof ApiError) {
        setNotice(err.message);
      } else {
        setNotice("Could not update the cart.");
      }
    } finally {
      setPending(false);
    }
  }

  if (loading) return <p className="text-ink/70">Loading book…</p>;

  if (error || !book) {
    return (
      <div className="space-y-4">
        <h1 className="font-serif text-4xl">Book</h1>
        <p className="text-ink/70">{error ?? "This book is not in the catalog."}</p>
        <Link href="/" className="text-accent underline">
          Back to browse
        </Link>
      </div>
    );
  }

  return (
    <article className="grid gap-8 md:grid-cols-[8rem_1fr]">
      {book.cover_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={book.cover_url}
          alt=""
          className="h-40 w-28 rounded object-cover"
        />
      ) : (
        <div className="h-40 w-28 rounded bg-line/80" />
      )}
      <div>
        <p className="text-sm uppercase tracking-wide text-ink/50">
          {book.category.name}
        </p>
        <h1 className="mt-1 font-serif text-4xl">{book.title}</h1>
        <p className="mt-2 text-lg text-ink/80">{book.author}</p>
        <p className="mt-4 max-w-2xl leading-relaxed text-ink/80">
          {book.description}
        </p>
        <dl className="mt-6 grid gap-2 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-ink/50">ISBN</dt>
            <dd>{book.isbn ?? "—"}</dd>
          </div>
          <div>
            <dt className="text-ink/50">Price</dt>
            <dd>{formatMoney(book.price_amount, book.currency)}</dd>
          </div>
          <div>
            <dt className="text-ink/50">Available</dt>
            <dd>{book.available > 0 ? book.available : "Out of stock"}</dd>
          </div>
        </dl>
        <form onSubmit={onAdd} className="mt-6 flex flex-wrap items-end gap-3">
          <label className="text-sm">
            Quantity
            <input
              type="number"
              min={1}
              max={Math.max(book.available, 1)}
              value={qty}
              onChange={(event) => setQty(Number(event.target.value) || 1)}
              className="mt-1 block w-24 rounded border border-line bg-card px-3 py-2"
              disabled={book.available < 1}
            />
          </label>
          <button
            type="submit"
            disabled={pending || book.available < 1}
            className="rounded bg-accent px-4 py-2 text-paper disabled:opacity-50"
          >
            Add to cart
          </button>
          <Link href="/cart" className="px-2 py-2 text-sm text-accent underline">
            View cart
          </Link>
        </form>
        {notice ? <p className="mt-3 text-sm">{notice}</p> : null}
      </div>
    </article>
  );
}
