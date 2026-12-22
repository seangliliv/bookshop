import type { Badge, Book } from "../types";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  "https://bookshop-bakong-khqr-backend.vercel.app"
).replace(/\/$/, "");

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
    crop: CROPS[item.id] ?? { height: "100%", width: "100%", left: 0, top: 0 },
  };
}

export async function fetchBooks(signal?: AbortSignal): Promise<Book[]> {
  const response = await fetch(`${API_URL}/api/books`, { cache: "no-store", signal });
  if (!response.ok) throw new Error(`Unable to load books (${response.status})`);
  const items = (await response.json()) as ApiBook[];
  return items.map(toBook);
}

export async function fetchBook(id: string, signal?: AbortSignal): Promise<Book | null> {
  const response = await fetch(`${API_URL}/api/books/${encodeURIComponent(id)}`, { cache: "no-store", signal });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Unable to load book (${response.status})`);
  return toBook((await response.json()) as ApiBook);
}
