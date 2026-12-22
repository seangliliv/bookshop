import type { Badge, Binding, Book, Category, Language } from "../types";

const BACKEND_API_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  "https://bookshop-bakong-khqr-backend.vercel.app"
).replace(/\/$/, "");

function apiUrl(path: string) {
  return typeof window === "undefined" ? `${BACKEND_API_URL}${path}` : `/api/catalog${path.replace(/^\/api/, "")}`;
}

type ApiBook = {
  id: string;
  title: string;
  author: string;
  category: string;
  department: string;
  price: number;
  was?: number | null;
  rating: number;
  reviews: number;
  cover: string;
  badge?: Badge | null;
  stars: number;
  in_stock?: boolean;
  stock_quantity?: number;
  binding?: Binding;
  languages?: Language[];
};

const CROPS: Record<string, Book["crop"]> = {
  "a-history-of-cambodia": { height: "100%", width: "275.27%", left: "-87.63%", top: 0 },
  "the-gate": { height: "100%", width: "111.91%", left: "-5.96%", top: 0 },
  "building-a-second-brain": { height: "100%", width: "100.49%", left: "-0.24%", top: 0 },
  "thinking-fast-and-slow": { height: "100%", width: "275.27%", left: "-87.63%", top: 0 },
  "when-clouds-fell": { height: "100%", width: "100.49%", left: "-0.24%", top: 0 },
  sapiens: { height: "100%", width: "100.49%", left: "-0.24%", top: 0 },
  "the-little-prince": { height: "119.35%", width: "100%", left: 0, top: "-9.67%" },
  "deep-work": { height: "119.35%", width: "100%", left: 0, top: "-9.67%" },
};

function toBook(item: ApiBook): Book {
  return {
    ...item,
    was: item.was ?? undefined,
    badge: item.badge ?? undefined,
    inStock: item.in_stock,
    stockQuantity: item.stock_quantity,
    binding: item.binding,
    languages: item.languages,
    crop: CROPS[item.id] ?? { height: "100%", width: "100%", left: 0, top: 0 },
  };
}

export async function fetchBooks(
  signal?: AbortSignal,
  filters: { department?: string; category?: string } = {},
): Promise<Book[]> {
  const params = new URLSearchParams();
  if (filters.department) params.set("department", filters.department);
  if (filters.category) params.set("category", filters.category);
  const query = params.toString();
  const response = await fetch(apiUrl(`/api/books${query ? `?${query}` : ""}`), { cache: "no-store", signal });
  if (!response.ok) throw new Error(`Unable to load books (${response.status})`);
  const items = (await response.json()) as ApiBook[];
  return items.map(toBook);
}

export async function fetchCategories(signal?: AbortSignal): Promise<Category[]> {
  const response = await fetch(apiUrl("/api/categories"), { cache: "no-store", signal });
  if (!response.ok) throw new Error(`Unable to load categories (${response.status})`);
  return (await response.json()) as Category[];
}

export async function fetchBook(id: string, signal?: AbortSignal): Promise<Book | null> {
  const response = await fetch(apiUrl(`/api/books/${encodeURIComponent(id)}`), { cache: "no-store", signal });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Unable to load book (${response.status})`);
  return toBook((await response.json()) as ApiBook);
}
