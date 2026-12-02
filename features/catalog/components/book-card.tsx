"use client";

import { formatMoney } from "../lib/catalog";
import type { Book, UpdateCatalogState } from "../types";
import { BagIcon, Heart, Stars } from "./catalog-icons";

type BookCardProps = {
  book: Book;
  saved: boolean;
  savedBooks: Record<string, boolean>;
  cartCount: number;
  update: UpdateCatalogState;
};

export function BookCard({ book, saved, savedBooks, cartCount, update }: BookCardProps) {
  return (
    <article className="card">
      <div className="cover-wrap">
        <div className="cover">
          <img src={book.cover} alt="" style={book.crop} />
        </div>
        {book.badge ? <span className={`tag ${book.badge.tone}`}>{book.badge.label}</span> : null}
        <button
          className={saved ? "wish on" : "wish"}
          type="button"
          aria-pressed={saved}
          aria-label={`Save ${book.title}`}
          onClick={() => update("saved", { ...savedBooks, [book.id]: !saved })}
        >
          <Heart filled={saved} />
        </button>
      </div>
      <div className="meta">
        <p className="cat">{book.category}</p>
        <h2>
          <a href={`/books/${book.id}`}>{book.title}</a>
        </h2>
        <p className="author">{book.author}</p>
        <div className="rating">
          <Stars value={book.stars} />
          <b>{book.rating.toFixed(1)}</b>
          <span>({book.reviews})</span>
        </div>
        <div className="buy">
          <div>
            <div className="price">
              {formatMoney(book.price)}
              {book.was ? <span className="was">{formatMoney(book.was)}</span> : null}
            </div>
            <span className="stock">In Stock</span>
          </div>
          <button
            className="cart"
            type="button"
            aria-label={`Add ${book.title} to cart`}
            onClick={() => {
              update("cart", cartCount + 1);
              update("note", `${book.title} added to cart`);
            }}
          >
            <BagIcon />
          </button>
        </div>
      </div>
    </article>
  );
}
