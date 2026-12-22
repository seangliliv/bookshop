"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { CartLine } from "./types";

const STORAGE_KEY = "shine-bookshop-cart";

type CartContextValue = {
  items: CartLine[];
  itemCount: number;
  isLoaded: boolean;
  storageError: string | null;
  addItem: (bookId: string) => void;
  setQuantity: (bookId: string, quantity: number) => void;
  removeItem: (bookId: string) => void;
};

const CartContext = createContext<CartContextValue | null>(null);

function isCartLineArray(value: unknown): value is CartLine[] {
  return (
    Array.isArray(value) &&
    value.every(
      (line) =>
        typeof line?.bookId === "string" &&
        Number.isInteger(line.quantity) &&
        line.quantity > 0,
    )
  );
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartLine[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(STORAGE_KEY);
      if (savedCart) {
        const parsed: unknown = JSON.parse(savedCart);
        if (!isCartLineArray(parsed)) {
          throw new Error("Saved cart data has an invalid format.");
        }
        setItems(parsed);
      }
    } catch (error) {
      console.error("Unable to load the saved cart.", error);
      setStorageError("Your saved cart could not be loaded from this browser.");
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!isLoaded) return;

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (error) {
      console.error("Unable to save the cart.", error);
      setStorageError("Cart changes could not be saved in this browser.");
    }
  }, [items, isLoaded]);

  function addItem(bookId: string) {
    setItems((current) => {
      const existing = current.find((line) => line.bookId === bookId);
      if (existing) {
        return current.map((line) =>
          line.bookId === bookId ? { ...line, quantity: line.quantity + 1 } : line,
        );
      }
      return [...current, { bookId, quantity: 1 }];
    });
  }

  function setQuantity(bookId: string, quantity: number) {
    if (!Number.isInteger(quantity) || quantity < 0 || quantity > 99) return;
    if (quantity === 0) {
      removeItem(bookId);
      return;
    }
    setItems((current) =>
      current.map((line) => (line.bookId === bookId ? { ...line, quantity } : line)),
    );
  }

  function removeItem(bookId: string) {
    setItems((current) => current.filter((line) => line.bookId !== bookId));
  }

  const value = useMemo(
    () => ({
      items,
      itemCount: items.reduce((total, line) => total + line.quantity, 0),
      isLoaded,
      storageError,
      addItem,
      setQuantity,
      removeItem,
    }),
    [items, isLoaded, storageError],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const cart = useContext(CartContext);
  if (!cart) {
    throw new Error("useCart must be used within a CartProvider.");
  }
  return cart;
}
