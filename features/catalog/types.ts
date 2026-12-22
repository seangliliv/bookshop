import type { CSSProperties } from "react";

export type Badge = {
  label: string;
  tone: "sale" | "classic" | "productivity" | "best" | "bi";
};

export type Book = {
  id: string;
  title: string;
  author: string;
  category: string;
  department: string;
  price: number;
  was?: number;
  rating: number;
  reviews: number;
  cover: string;
  crop: CSSProperties;
  badge?: Badge;
  stars: number;
  inStock?: boolean;
  stockQuantity?: number;
  binding?: Binding;
  languages?: Language[];
};

export type Category = {
  name: string;
  count: number;
};

export type Language = "khmer" | "english" | "bilingual";
export type Binding = "paperback" | "cloth" | "collector";

export type BookFacets = {
  languages: Language[];
  binding: Binding;
};

export type CatalogState = {
  query: string;
  headerQuery: string;
  sort: string;
  view: "grid" | "list";
  department: string;
  deptFilters: boolean;
  category: string;
  categoryFilters: boolean;
  chips: string[];
  saved: Record<string, boolean>;
  page: number;
  perPage: number;
  minPrice: string;
  maxPrice: string;
  appliedRange: [number, number] | null;
  inStock: boolean;
  express: boolean;
  preorder: boolean;
  khmer: boolean;
  english: boolean;
  bilingual: boolean;
  paperback: boolean;
  cloth: boolean;
  collector: boolean;
  minRating: number | null;
  note: string;
  email: string;
  showEmpty: boolean;
};

export type UpdateCatalogState = <K extends keyof CatalogState>(
  key: K,
  value: CatalogState[K],
) => void;
