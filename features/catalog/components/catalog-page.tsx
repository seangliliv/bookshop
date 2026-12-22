"use client";

import { BookCard } from "./book-card";
import { CatalogIntro } from "./catalog-intro";
import { CatalogPagination } from "./catalog-pagination";
import { CatalogSidebar } from "./catalog-sidebar";
import { CatalogToolbar } from "./catalog-toolbar";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";
import { useCatalog } from "../hooks/use-catalog";
import { useCart } from "@/features/cart/cart-provider";

export default function CatalogPage() {
  const {
    state,
    update,
    books,
    visibleBooks,
    pageCount,
    safePage,
    reset,
    loading,
    error,
    categories,
    categoryOptions,
  } = useCatalog();
  const { addItem } = useCart();

  function handleAddToCart(book: (typeof books)[number]) {
    addItem(book.id);
    update("note", `${book.title} added to cart`);
  }

  return (
    <>
      <SiteHeader state={state} update={update} departments={categories} />
      <CatalogIntro />
      <CatalogToolbar state={state} count={books.length} update={update} />

      <div className="workspace">
        <CatalogSidebar
          state={state}
          update={update}
          reset={reset}
          departments={categories}
          categoryOptions={categoryOptions}
        />
        <section id="catalog">
          {loading ? (
            <div className="zero"><h2>Loading the catalog…</h2></div>
          ) : error ? (
            <div className="zero"><h2>Could not load books</h2><p>{error}</p></div>
          ) : state.showEmpty || visibleBooks.length === 0 ? (
            <div className="zero">
              <h2>No titles match this shelf</h2>
              <p>Try another department, clear the price band, or reset the archive.</p>
              <button className="clear-all" type="button" onClick={reset}>Reset filters</button>
            </div>
          ) : (
            <div className={state.view === "grid" ? "grid" : "list"}>
              {visibleBooks.map((book) => (
                <BookCard
                  key={book.id}
                  book={book}
                  saved={Boolean(state.saved[book.id])}
                  savedBooks={state.saved}
                  update={update}
                  onAddToCart={handleAddToCart}
                />
              ))}
            </div>
          )}
          <p className="note" role="status">{state.note}</p>

          <CatalogPagination
            state={state}
            pageCount={pageCount}
            safePage={safePage}
            update={update}
          />

          <div className="empty-note">
            <span>ⓘ Developer Reference: Zero-results Fallback State Preview</span>
            <button type="button" onClick={() => update("showEmpty", !state.showEmpty)}>
              Toggle preview
            </button>
          </div>
        </section>
      </div>

      <SiteFooter state={state} update={update} />
    </>
  );
}
