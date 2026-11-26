"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import {
  ApiError,
  BookSummary,
  Category,
  listBooks,
  listCategories,
} from "@/lib/api";
import { formatMoney } from "@/lib/money";

export function CatalogBrowser() {
  const router = useRouter();
  const params = useSearchParams();
  const q = params.get("q") ?? "";
  const category = params.get("category") ?? "";
  const page = Number(params.get("page") ?? "1") || 1;

  const [draftQuery, setDraftQuery] = useState(q);
  const [categories, setCategories] = useState<Category[]>([]);
  const [books, setBooks] = useState<BookSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setDraftQuery(q);
  }, [q]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    Promise.all([
      listBooks({ q, category, page }),
      listCategories().catch(() => [] as Category[]),
    ])
      .then(([result, categoryList]) => {
        if (cancelled) return;
        setBooks(result.items);
        setTotal(result.total);
        setCategories(categoryList);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setBooks([]);
        setTotal(0);
        setError(err instanceof ApiError ? err.message : "Could not load books.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [q, category, page]);

  function pushQuery(next: { q?: string; category?: string; page?: number }) {
    const search = new URLSearchParams();
    const nextQ = next.q ?? q;
    const nextCategory = next.category ?? category;
    const nextPage = next.page ?? 1;
    if (nextQ) search.set("q", nextQ);
    if (nextCategory) search.set("category", nextCategory);
    if (nextPage > 1) search.set("page", String(nextPage));
    const query = search.toString();
    router.push(query ? `/?${query}` : "/");
  }

  function onSearch(event: FormEvent) {
    event.preventDefault();
    pushQuery({ q: draftQuery.trim(), page: 1 });
  }

  const hasFilter = q.length > 0 || category.length > 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl">Browse</h1>
        <p className="mt-2 max-w-xl text-ink/70">
          Titles, prices, and copies still on the shelf.
        </p>
      </div>

      <form onSubmit={onSearch} className="flex flex-wrap gap-3">
        <label className="sr-only" htmlFor="search">
          Search books
        </label>
        <input
          id="search"
          value={draftQuery}
          onChange={(event) => setDraftQuery(event.target.value)}
          placeholder="Title, author, or ISBN"
          className="min-w-56 flex-1 rounded border border-line bg-card px-3 py-2"
        />
        <label className="sr-only" htmlFor="category">
          Category
        </label>
        <select
          id="category"
          value={category}
          onChange={(event) =>
            pushQuery({ category: event.target.value, page: 1 })
          }
          className="rounded border border-line bg-card px-3 py-2"
        >
          <option value="">All categories</option>
          {categories.map((item) => (
            <option key={String(item.id)} value={item.slug}>
              {item.name}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="rounded bg-ink px-4 py-2 text-paper"
        >
          Search
        </button>
      </form>

      {loading ? <p className="text-ink/70">Loading the shelf…</p> : null}

      {!loading && error ? (
        <EmptyPanel title="Catalog is unavailable" body={error} />
      ) : null}

      {!loading && !error && books.length === 0 ? (
        <EmptyPanel
          title={hasFilter ? "No books match" : "The shelf is empty"}
          body={
            hasFilter
              ? "Try another title, author, ISBN, or category."
              : "Books will show here when the catalog has titles."
          }
        />
      ) : null}

      {!loading && !error && books.length > 0 ? (
        <>
          <p className="text-sm text-ink/60">{total} titles</p>
          <ul className="grid gap-4 sm:grid-cols-2">
            {books.map((book) => (
              <li key={book.id}>
                <Link
                  href={`/books/${book.id}`}
                  className="flex h-full gap-4 rounded border border-line bg-card p-4 hover:border-accent"
                >
                  <Cover url={book.cover_url} title={book.title} />
                  <span className="min-w-0">
                    <span className="block font-serif text-xl leading-snug">
                      {book.title}
                    </span>
                    <span className="mt-1 block text-sm text-ink/70">
                      {book.author}
                    </span>
                    <span className="mt-3 block text-sm">
                      {formatMoney(book.price_amount, book.currency)}
                    </span>
                    <span className="mt-1 block text-sm text-moss">
                      {book.available > 0
                        ? `${book.available} available`
                        : "Out of stock"}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </div>
  );
}

function Cover({ url, title }: { url: string | null; title: string }) {
  if (!url) {
    return (
      <span
        aria-hidden
        className="h-24 w-16 shrink-0 rounded bg-line/80"
        title={title}
      />
    );
  }
  return (
    // Remote covers come from the catalog API; hosts are not known at build time.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={url}
      alt=""
      className="h-24 w-16 shrink-0 rounded object-cover"
    />
  );
}

function EmptyPanel({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded border border-dashed border-line bg-card px-4 py-8">
      <h2 className="font-serif text-2xl">{title}</h2>
      <p className="mt-2 text-ink/70">{body}</p>
    </div>
  );
}
