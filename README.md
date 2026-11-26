# bookshop-bakong-khqr

Next.js storefront for the bookshop. Catalog, cart, and checkout data come from the FastAPI service in `bookshop-bakong-khqr-backend`. This repository does not hold Bakong tokens, merchant fields, or a database URL.

## Run

```bash
npm install
cp .env.example .env.local
npm run dev
```

`NEXT_PUBLIC_API_URL` defaults to `http://localhost:8000` when it is unset. The browser calls that origin with credentials so the API session cookie can travel with cart requests.

Compose for Postgres, the API, and the worker lives in `bookshop-bakong-khqr-backend`. Start those services there, then run this app with `npm run dev`.

## Pages

| Route | What it does |
| --- | --- |
| `/` | Book grid with search, category, price, and available copies. |
| `/books/[id]` | Description, author, ISBN, price, stock, add to cart. |
| `/cart` | Lines, quantity, remove, subtotal from the API. |
| `/checkout` | Review of the current cart. Confirm is a placeholder and does not create an order or a QR. |

If the catalog API is down, the grid shows an empty unavailable state. The client types stay aligned with the HTTP contract in the project design.
