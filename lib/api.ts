export const DEFAULT_API_URL = "http://localhost:8000";

export type Category = {
  id: string | number;
  name: string;
  slug: string;
};

export type BookSummary = {
  id: string;
  title: string;
  author: string;
  price_amount: number;
  currency: string;
  cover_url: string | null;
  available: number;
};

export type BookDetail = BookSummary & {
  description: string;
  isbn: string | null;
  category: Category;
};

export type PageResult<T> = {
  items: T[];
  page: number;
  page_size: number;
  total: number;
};

export type CartItem = {
  book_id: string;
  title: string;
  unit_price_amount: number;
  currency: string;
  qty: number;
  line_total_amount: number;
  available: number;
};

export type Cart = {
  items: CartItem[];
  subtotal_amount: number;
  currency: string;
};

export type ApiErrorBody = {
  error?: { code?: string; message?: string };
};

export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

export function apiBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim();
  const base = configured && configured.length > 0 ? configured : DEFAULT_API_URL;
  return base.replace(/\/$/, "");
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${apiBaseUrl()}${path}`, {
      ...init,
      credentials: "include",
      headers: {
        Accept: "application/json",
        ...(init?.body ? { "Content-Type": "application/json" } : {}),
        ...init?.headers,
      },
    });
  } catch {
    throw new ApiError("The catalog service is not reachable.", 0, "network");
  }

  if (!response.ok) {
    let code: string | undefined;
    let message = "Request failed.";
    try {
      const body = (await response.json()) as ApiErrorBody;
      code = body.error?.code;
      if (body.error?.message) message = body.error.message;
    } catch {
      message = response.statusText || message;
    }
    throw new ApiError(message, response.status, code);
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export function listCategories(): Promise<Category[]> {
  return request<Category[]>("/api/categories");
}

export function listBooks(params: {
  q?: string;
  category?: string;
  page?: number;
}): Promise<PageResult<BookSummary>> {
  const search = new URLSearchParams();
  if (params.q) search.set("q", params.q);
  if (params.category) search.set("category", params.category);
  if (params.page && params.page > 1) search.set("page", String(params.page));
  const query = search.toString();
  return request<PageResult<BookSummary>>(
    `/api/books${query ? `?${query}` : ""}`,
  );
}

export function getBook(id: string): Promise<BookDetail> {
  return request<BookDetail>(`/api/books/${encodeURIComponent(id)}`);
}

export function getCart(): Promise<Cart> {
  return request<Cart>("/api/cart");
}

export function addCartItem(bookId: string, qty: number): Promise<Cart> {
  return request<Cart>("/api/cart/items", {
    method: "POST",
    body: JSON.stringify({ book_id: bookId, qty }),
  });
}

export function updateCartItem(bookId: string, qty: number): Promise<Cart> {
  return request<Cart>(`/api/cart/items/${encodeURIComponent(bookId)}`, {
    method: "PATCH",
    body: JSON.stringify({ qty }),
  });
}

export function removeCartItem(bookId: string): Promise<void> {
  return request<void>(`/api/cart/items/${encodeURIComponent(bookId)}`, {
    method: "DELETE",
  });
}
