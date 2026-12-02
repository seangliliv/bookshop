"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/features/cart/cart-provider";
import type { Book } from "../types";
import { BagIcon } from "./catalog-icons";

export function BookDetailActions({ book }: { book: Book }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  function addToCart() {
    addItem(book.id);
    setAdded(true);
  }

  return (
    <div className="book-detail-actions">
      <button className="book-detail-add" type="button" onClick={addToCart}>
        <BagIcon />
        {added ? "Added to cart" : "Add to cart"}
      </button>
      <Link href="/cart">View cart</Link>
      {added ? (
        <span className="book-detail-status" role="status">
          {book.title} added to your cart.
        </span>
      ) : null}
    </div>
  );
}
