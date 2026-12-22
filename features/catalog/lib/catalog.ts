import { FACETS } from "../data/books";
import type { Book, CatalogState, Language, Binding } from "../types";

export function filterAndSortBooks(books: Book[], state: CatalogState): Book[] {
  const query = (state.query || state.headerQuery).trim().toLowerCase();
  const languages: Language[] = [];
  if (state.khmer) languages.push("khmer");
  if (state.english) languages.push("english");
  if (state.bilingual) languages.push("bilingual");

  const bindings: Binding[] = [];
  if (state.paperback) bindings.push("paperback");
  if (state.cloth) bindings.push("cloth");
  if (state.collector) bindings.push("collector");

  let filtered = books.filter((book) => {
    if (query && !`${book.title} ${book.author} ${book.category}`.toLowerCase().includes(query)) {
      return false;
    }
    if (state.deptFilters && book.department !== state.department) return false;
    if (state.categoryFilters && state.category !== "all" && book.category !== state.category) return false;
    if (
      state.appliedRange &&
      (book.price < state.appliedRange[0] || book.price > state.appliedRange[1])
    ) {
      return false;
    }
    if (!state.inStock && !state.express && !state.preorder) return false;

    const facets = FACETS[book.id];
    const bookLanguages = book.languages ?? facets?.languages ?? [];
    const bookBinding = book.binding ?? facets?.binding;
    if (languages.length > 0 && !languages.some((language) => bookLanguages.includes(language))) return false;
    if (bindings.length > 0 && (!bookBinding || !bindings.includes(bookBinding))) return false;
    if (state.minRating != null && book.rating < state.minRating) return false;
    if (
      state.chips.includes("Khmer History") &&
      !/khmer|history/i.test(`${book.category} ${book.department}`)
    ) {
      return false;
    }
    if (state.chips.includes("Under ៛80,000") && book.price >= 80000) return false;
    return true;
  });

  switch (state.sort) {
    case "price-asc":
      filtered = [...filtered].sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      filtered = [...filtered].sort((a, b) => b.price - a.price);
      break;
    case "title":
      filtered = [...filtered].sort((a, b) => a.title.localeCompare(b.title));
      break;
    case "rating":
      filtered = [...filtered].sort((a, b) => b.rating - a.rating);
      break;
  }

  return filtered;
}

export function formatMoney(amount: number): string {
  return `៛${Math.round(amount).toLocaleString("en-US")}`;
}
