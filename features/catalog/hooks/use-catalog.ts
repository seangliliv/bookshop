"use client";

import { useEffect, useMemo, useState } from "react";
import { DEFAULT_CATALOG_STATE, INITIAL_CHIPS } from "../data/books";
import { filterAndSortBooks } from "../lib/catalog";
import { fetchBooks } from "../lib/api";
import type { Book, CatalogState, UpdateCatalogState } from "../types";

export function useCatalog() {
  const [state, setState] = useState<CatalogState>(DEFAULT_CATALOG_STATE);
  const [sourceBooks, setSourceBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetchBooks(controller.signal)
      .then(setSourceBooks)
      .catch((cause) => {
        if (cause instanceof DOMException && cause.name === "AbortError") return;
        setError(cause instanceof Error ? cause.message : "Unable to load the catalog.");
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, []);

  const update: UpdateCatalogState = (key, value) => {
    setState((current) => ({ ...current, [key]: value }));
  };

  const books = useMemo(() => filterAndSortBooks(sourceBooks, state), [sourceBooks, state]);
  const pageCount = Math.max(1, Math.ceil(books.length / state.perPage));
  const safePage = Math.min(state.page, pageCount);
  const visibleBooks = books.slice((safePage - 1) * state.perPage, safePage * state.perPage);

  function reset() {
    setState((current) => ({
      ...DEFAULT_CATALOG_STATE,
      chips: [...INITIAL_CHIPS],
      saved: current.saved,
      email: current.email,
      showEmpty: current.showEmpty,
    }));
  }

  return { state, update, books, visibleBooks, pageCount, safePage, reset, loading, error };
}
