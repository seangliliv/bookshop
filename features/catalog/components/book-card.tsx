"use client";

import { formatMoney } from "../lib/catalog";
import type { Book, UpdateCatalogState } from "../types";
import { BagIcon, Heart, Stars } from "./catalog-icons";
import Link from "next/link";

type BookCardProps = {
  book: Book;
  saved: boolean;
  savedBooks: Record<string, boolean>;
  update: UpdateCatalogState;
  onAddToCart: (book: Book) => void;
};

export function BookCard({ book, saved, savedBooks, update, onAddToCart }: BookCardProps) {
  return (
    <article className="card">
      <div className="cover-wrap">
        <div className="cover">
          <Link href={`/books/${book.id}`} aria-label={`View ${book.title} details`}>
            <img src={book.cover} alt="" style={book.crop} />
          </Link>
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
            onClick={() => onAddToCart(book)}
          >
            <BagIcon />
            <span>Add to cart</span>
          </button>
        </div>
      </div>
    </article>
  );
}
