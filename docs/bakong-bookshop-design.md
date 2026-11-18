# Bookshop Bakong KHQR — build design

Personal learning project: a small online bookstore whose checkout is a dynamic Cambodia KHQR. The customer pays from a Bakong member app. This service never decides that an order is paid until the Bakong Open API says so, and the amount matches the order.

Stack is fixed: Next.js + TypeScript + Tailwind, Python FastAPI, PostgreSQL, Bakong Open API, the official KHQR SDK, Postman, Docker Compose, Git/GitHub.

Two Git repositories, not one monorepo: `bookshop-bakong-khqr` (Next.js) and `bookshop-bakong-khqr-backend` (FastAPI, Postgres, the Bakong client, and the worker). Pages, routes, and the HTTP API below stay the contract. The repos do not share a code package.

This is not a production payments integration. Sandbox hosts, token renewal, and a few response fields move between NBC document versions. Anything that depends on those is marked **confirm against current Bakong docs**.

Public sources used for the payment shape (do not copy sample accounts or QR strings from them into code or git):

- NBC KHQR SDK Document, the revision whose table of contents is v2.9 (May 2025). Official SDK targets in that document: iOS, Java, C#, JavaScript. JavaScript install shown there: `npm install bakong-khqr`.
- NBC Bakong Open API document: `POST {baseUrl}/v1/check_transaction_by_md5` with `Authorization: Bearer` and body `{"md5": "<hash of the QR string>"}`.
- NBC QR Payment Integration guide: merchant generates the QR (SDK or EMV) on the server, shows it with an expiry, and polls Bakong. The guide says the QR timeout shall not exceed 10 minutes, and that the MD5 check applies to dynamic KHQR only.

No merchant secret, token, or account id is written in this plan. Those come from NBC registration and live only in environment variables.

## Design decisions

1. The browser talks to FastAPI for data and to Next.js for pages. Those apps are the separate repositories `bookshop-bakong-khqr` and `bookshop-bakong-khqr-backend`. Only the API process calls Bakong. The KHQR string is built locally with the official JavaScript SDK; verification is a separate Open API call.
2. Catalog money is integer minor units (USD cents in v1). The order snapshots title and unit price. Stock is reserved at checkout and released on cancel or hold expiry.
3. One order has many payment attempts, at most one `pending` and at most one `success`. A client cannot set status to paid.
4. Each dynamic QR lives at most 5 minutes, and never past the 10-minute cap in the integration guide. The order hold is 30 minutes so the customer can request a new QR after one expires.
5. A `BakongClient` interface has a fake for tests and local UI work. `bookshop-bakong-khqr-backend` boots and sells nothing through KHQR until `BAKONG_TOKEN` and the merchant fields are set.

## Architecture

```mermaid
flowchart LR
  browser[Browser]
  web[web Next.js]
  api[api FastAPI]
  worker[worker same image]
  db[(PostgreSQL)]
  sdk[bakong-khqr local]
  bakong[Bakong Open API]

  browser --> web
  browser --> api
  api --> db
  worker --> db
  api --> sdk
  worker --> bakong
  api --> bakong
```

| Piece | Role |
| --- | --- |
| `web` | App Router UI. Renders pages, cart controls, and the QR from a string the API returns. No Bakong token, no price calculation. |
| `api` | Auth, catalog, cart, orders, QR generation, status reads, admin. Owns the database. |
| `worker` | Same image as `api`, different command, both built from `bookshop-bakong-khqr-backend`. Expires QR rows and polls Bakong for `pending` payments so a closed tab still resolves inside the QR window. |
| `db` | PostgreSQL 16. One database, `bookshop`. |
| KHQR SDK | Official `bakong-khqr` Node package, invoked only inside the API image. It does not take the Open API token. Generation is local. |
| Bakong Open API | Server-side HTTPS calls for `check_transaction_by_md5`. Base URL from `BAKONG_BASE_URL`. **confirm against current Bakong docs.** |

`bookshop-bakong-khqr-backend` owns Docker Compose. Services: `db`, `api`, `worker`, `web`. `api` and `worker` build from that repo. `web` builds from the `bookshop-bakong-khqr` checkout (`BOOKSHOP_WEB_CONTEXT`, default `../bookshop-bakong-khqr`). There is no third repository for Compose. Dev ports: web `3000`, api `8000`, Postgres `5432` (dev only). `api` and `worker` wait on `db` health. `web` waits on `api`. Backend-only work is `docker compose up db api worker` from `bookshop-bakong-khqr-backend`, with no web checkout required.

How a request moves:

- Page loads come from Next.js.
- Mutations and polls are `fetch` from the browser to FastAPI with credentials, so the session cookie is sent. CORS allows `http://localhost:3000` with credentials. Different localhost ports are cross-origin and same-site; the cookie is `HttpOnly` and `SameSite=Lax`.
- FastAPI is the only writer of orders and payments.
- The worker and the status endpoint share one code path, `reconcile_payment(payment_id)`, so they cannot disagree.

KHQR generation stays in Python's control:

- NBC's SDK document does not list a Python library. Do not pip-install a community reimplementation and treat it as official.
- The API image contains Node and `bakong-khqr`. A small script reads a JSON object on stdin (`merchant` fields only) and writes `{ "qr", "md5" }` or an SDK error on stdout. FastAPI runs it as a local subprocess. No network, no token in that process.
- After generation, FastAPI calls the SDK `verify` on the string. Persist the row only when `verify` says valid. **confirm against current Bakong docs** if the verify result shape differs from `isValid`.

Use merchant KHQR (`generateMerchant`) when the sandbox account is a merchant account: Bakong account id, merchant name, merchant city, merchant id, acquiring bank. If NBC issued an individual account instead, use `generateIndividual` and leave merchant id empty. **confirm against current Bakong docs** and against the account type on the registration. Do not put a sample account from the PDF into `.env`.

Deeplink (`generate_deeplink_by_qr` in the SDK guide) is out of v1. The web checkout displays a QR. **confirm against current Bakong docs** before adding a "open in app" link.

### Environment

`bookshop-bakong-khqr-backend/.env` is gitignored. `bookshop-bakong-khqr-backend/.env.example` lists every name in the table except `NEXT_PUBLIC_API_URL`, with empty values. `bookshop-bakong-khqr/.env.example` has only `NEXT_PUBLIC_API_URL` (`http://localhost:8000` in dev). The web repo has no database URL and no Bakong variables.

| Name | Use |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | `bookshop-bakong-khqr` only. Base URL the browser uses for FastAPI. |
| `DATABASE_URL` | `bookshop-bakong-khqr-backend`. SQLAlchemy URL for the `db` service. Dev password is local-only. |
| `JWT_SECRET` | Signs the session. |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | First-boot admin if none exists. Learning convenience, not a deploy pattern. |
| `CORS_ORIGIN` | `http://localhost:3000`. |
| `STORE_CURRENCY` | `USD` for v1. |
| `BAKONG_BASE_URL` | Open API origin. **confirm against current Bakong docs.** |
| `BAKONG_TOKEN` | Bearer token from NBC developer registration. Never logged, never sent to the browser. |
| `BAKONG_ACCOUNT_ID` | Account encoded in the QR. |
| `BAKONG_MERCHANT_ID` | Merchant KHQR only. |
| `BAKONG_ACQUIRING_BANK` | Merchant KHQR only. |
| `BAKONG_MERCHANT_NAME` | Max 25 characters in the SDK. |
| `BAKONG_MERCHANT_CITY` | Max 15. Default `Phnom Penh` matches the SDK default. |
| `QR_TTL_SECONDS` | Default `300`. Hard cap `600`. |
| `ORDER_HOLD_SECONDS` | Default `1800`. |

Startup: if Bakong variables are missing, catalog, cart, and auth still run. `POST /api/orders/{id}/payments` returns `503` with `bakong_not_configured`.

### Currency

v1 store currency is USD (ISO 4217 numeric `840` in KHQR).

- Database amounts are integer cents. `1999` is `$19.99`.
- Convert with `decimal.Decimal`, quantize to two places, then pass a decimal to the SDK. Do not build the amount with binary float.
- KHR (`116`) is whole riel only. Do not enable it until the Bakong account currency is confirmed. A single `STORE_CURRENCY` avoids mixed carts.
- The currency written into the QR is the order currency. Reject checkout if they differ.

Suggested book MCC is `5942` (bookstores). The SDK defaults to `5999`. **confirm against current Bakong docs** that `5942` is accepted; fall back to `5999` if the SDK returns invalid MCC (error code 51 in the v2.9 code list).

## Page map

Customer routes require a session except catalog, book detail, login, and register.

| Route | Purpose |
| --- | --- |
| `/` | Book grid. Category filter, search box, price, available copies. |
| `/books/[id]` | Description, author, ISBN, price, stock, add to cart. |
| `/login`, `/register` | Email and password. |
| `/cart` | Lines, change qty, remove, subtotal from the API, go to checkout. |
| `/checkout` | Review snapshot. Confirm creates the order. No card form. |
| `/orders/[id]/pay` | QR image, amount, countdown, status line. Polls until success, failure, or expiry. Button for a new QR when the attempt is expired or failed and the order hold remains. |
| `/orders` | This customer's orders, newest first. |
| `/orders/[id]` | Line items and each payment attempt with status. |

Admin routes require `role = admin`. They stay in `bookshop-bakong-khqr`, route group `app/admin`.

| Route | Purpose |
| --- | --- |
| `/admin` | Counts: orders today, payments in each status, books with `available <= 5`. |
| `/admin/books` | List, create, edit. Price in dollars in the form; API stores cents. |
| `/admin/books/[id]` | Edit text fields and set `stock_qty`. Cannot set stock below `reserved_qty`. Deactivate instead of hard-delete when the book has orders. |
| `/admin/categories` | Create, rename, delete only when no book uses it. |
| `/admin/orders` | Filter by order status. Open a row for items, customer email, payments. |
| `/admin/orders/[id]` | Same detail as the customer page, plus Fulfill when status is `paid`. |
| `/admin/transactions` | Payment attempts filtered by `pending`, `success`, `failed`, `expired`. Shows bill number, amount, reason, Bakong hash if any. Recheck asks the server to call Bakong again; the form has no paid checkbox. |

Empty states: no search hits, empty cart, no orders, Bakong not configured on the pay page.

## PostgreSQL schema

UUID primary keys except small lookup rows, which can be `bigint identity`. Timestamps are `timestamptz`. Money columns are `integer` cents plus `char(3)` currency.

### Tables

**users**

| Column | Notes |
| --- | --- |
| `id` | PK |
| `email` | Unique, stored lowercased |
| `password_hash` | Argon2 |
| `full_name` | |
| `role` | `customer` or `admin` |
| `created_at` | |

**categories** — `id`, `name` unique, `slug` unique.

**books**

| Column | Notes |
| --- | --- |
| `id` | PK |
| `category_id` | FK categories, restrict delete |
| `title`, `author` | |
| `isbn` | Unique, nullable |
| `description` | |
| `price_amount` | Cents, `> 0` |
| `currency` | `USD` in v1 |
| `stock_qty` | `>= 0`, on-hand copies |
| `reserved_qty` | `>= 0` and `<= stock_qty` |
| `cover_url` | Nullable URL or site path |
| `is_active` | Inactive books stay on old orders but drop out of the catalog |
| `created_at`, `updated_at` | |

`available` is `stock_qty - reserved_qty`. It is not stored.

**carts** — `id`, `user_id` unique FK, `updated_at`. One open cart per user.

**cart_items** — PK `(cart_id, book_id)`, `qty > 0`. FK book, cascade delete from cart.

**orders**

| Column | Notes |
| --- | --- |
| `id` | PK |
| `user_id` | FK |
| `order_number` | Unique, human display, e.g. `BS000042` |
| `status` | See below |
| `currency` | |
| `subtotal_amount`, `total_amount` | Cents. v1 has no shipping or tax; they are equal |
| `stock_state` | `reserved`, `committed`, `released` |
| `hold_expires_at` | Order created + `ORDER_HOLD_SECONDS` |
| `created_at`, `paid_at`, `cancelled_at` | |

**order_items** — `id`, `order_id` FK cascade, `book_id` FK restrict, `title_snapshot`, `unit_price_amount`, `qty`, `line_total_amount`. The snapshot is what was charged even if the book price later changes.

**idempotency_keys** — PK `(user_id, key)`, `request_hash`, `order_id` FK, `created_at`. Used by `POST /api/orders`. Drop rows older than 24 hours from the worker.

**payments**

| Column | Notes |
| --- | --- |
| `id` | PK |
| `order_id` | FK |
| `attempt` | Integer starting at 1 |
| `status` | `pending`, `success`, `failed`, `expired` |
| `reason_code` | Nullable. See list below |
| `amount`, `currency` | Copied from the order at creation |
| `bill_number` | Unique, max 25 characters. This is the KHQR bill number. Shape `BS000042-1` |
| `qr_payload` | EMV string. Needed for display and audit. Not a secret, still do not dump it into info logs on every poll |
| `qr_md5` | Unique. SDK `md5` of that string. This is the Bakong lookup key |
| `expires_at` | `min(now + QR_TTL, order.hold_expires_at)`, and TTL never above 600 seconds |
| `bakong_hash` | Unique, nullable. The transaction hash from a successful lookup |
| `from_account_id`, `to_account_id` | Nullable, filled from Bakong data |
| `bakong_response_code`, `bakong_error_code` | Nullable ints from the last call |
| `last_checked_at` | |
| `created_at`, `verified_at` | |

Partial unique indexes:

- one `pending` payment per order
- one `success` payment per order

**payment_events** — append-only log. `id`, `payment_id` FK, `event_type`, `detail` jsonb, `created_at`.

Event types: `qr_created`, `bakong_not_found`, `bakong_success`, `bakong_failed`, `bakong_error`, `expired`, `rejected_mismatch`, `paid_after_expiry`, `duplicate_payment`.

`detail` stores the Bakong response code, error code, and message. Do not store `BAKONG_TOKEN`. Truncate oversized bodies.

### Order status

| Status | Meaning |
| --- | --- |
| `pending_payment` | Stock is `reserved`. Waiting for a successful payment inside the hold. |
| `paid` | Exactly one payment is `success` and stock is `committed`. |
| `fulfilled` | Admin marked a `paid` order handed off. Payment rows do not change. |
| `expired` | Hold ended with no success. Stock is `released`. |
| `cancelled` | Customer cancelled while `pending_payment`. Stock is `released`. |

Allowed moves: `pending_payment` → `paid` | `expired` | `cancelled`. `paid` → `fulfilled`. No move back to `pending_payment`.

### Payment status and reasons

| Status | When |
| --- | --- |
| `pending` | QR generated, not yet a terminal Bakong result, and `expires_at` is in the future. |
| `success` | Bakong `responseCode` 0, and amount, currency, and credited account match. |
| `failed` | Bakong reported failure, or a success payload failed our checks, or a second payment arrived. |
| `expired` | Local clock passed `expires_at` and Bakong still has no transaction. |

`reason_code` values: `bakong_failed`, `amount_mismatch`, `currency_mismatch`, `account_mismatch`, `paid_after_expiry`, `duplicate_payment`, `expired_unpaid`.

Bakong transport errors and HTTP 401 do not change `pending`. They write `bakong_error`. A 401 means the token needs renewal; surface that on the admin dashboard. Renewal URL: **confirm against current Bakong docs.**

### Stock transitions

All three run in one database transaction. Lock book rows with `SELECT … FOR UPDATE` in `book_id` order.

| Event | Effect |
| --- | --- |
| Create order | For each line, require `stock_qty - reserved_qty >= qty`, then `reserved_qty += qty`. Set `stock_state = reserved`. Clear the cart. |
| Payment becomes `success` | `stock_qty -= qty`, `reserved_qty -= qty`, `stock_state = committed`. |
| Cancel, or hold expiry with no success | `reserved_qty -= qty`, `stock_state = released`. |

`stock_state` is what makes release and commit idempotent. A second call no-ops.

### Bakong result mapping

Public Open API samples (**confirm against current Bakong docs**):

- Success: `responseCode` 0, `data` with `hash`, `fromAccountId`, `toAccountId`, `currency`, `amount`, optional `description`.
- Not found: `responseCode` 1, `errorCode` 1, `data` null.
- Failed: `responseCode` 1, `errorCode` 3, `data` null.

| Bakong result | Local effect |
| --- | --- |
| Not found, QR not expired | Stay `pending`. |
| Not found, QR expired | Payment `expired` / `expired_unpaid`. Order stays `pending_payment` until the hold ends. |
| Success and checks pass, order still `pending_payment` | Payment `success`, order `paid`, stock committed. |
| Success but amount, currency, or `toAccountId` does not match | Payment `failed` with the mismatch reason. Order stays `pending_payment`. Do not commit stock. |
| Success after stock was already released | Payment `failed` / `paid_after_expiry`. Store `bakong_hash`. Do not flip the order to `paid`. |
| Success when this order already has a `success` payment | Payment `failed` / `duplicate_payment`. |
| Failed | Payment `failed` / `bakong_failed`. Customer may start a new attempt. |
| Timeout, 5xx, 401 | Stay `pending`. Log `bakong_error`. |

Account match: `toAccountId` must be the configured merchant account. Sandbox responses sometimes use a different string than the id written into the QR. **confirm against current Bakong docs** with one real sandbox payment before enforcing equality. Until that is confirmed, store the returned id and treat a mismatch as `account_mismatch` rather than `success`.

Amount match: parse Bakong `amount` as `Decimal`, quantize to the currency scale, compare to the order total. USD must be exact cents. No tolerance band.

## REST API

JSON errors: `{ "error": { "code": "out_of_stock", "message": "Not enough copies of …" } }`.

Success bodies are the resource, no extra envelope. Lists use `{ "items": [], "page": 1, "page_size": 20, "total": 0 }`.

| HTTP | Code |
| --- | --- |
| 400 | `validation_error` |
| 401 | `unauthenticated` |
| 403 | `forbidden` |
| 404 | `not_found` |
| 409 | `conflict`, `out_of_stock`, `order_not_payable` |
| 503 | `bakong_not_configured` |

### Auth

`POST /api/auth/register` `{ email, password, full_name }` → `201` `{ id, email, full_name, role }`. Also sets the cookie.

`POST /api/auth/login` `{ email, password }` → `204` and cookie.

`POST /api/auth/logout` → `204` clears cookie.

`GET /api/auth/me` → `{ id, email, full_name, role }`.

Password minimum 8 characters. Generic message on bad login.

### Catalog

`GET /api/categories` → `[{ id, name, slug }]`.

`GET /api/books?q=&category=&page=` → items `{ id, title, author, price_amount, currency, cover_url, available }`. `q` matches title, author, or ISBN, case-insensitive. Inactive and zero-available books stay visible with `available: 0` so the detail page can say out of stock. Hidden when inactive.

`GET /api/books/{id}` adds `description`, `isbn`, `category`.

### Cart

All require a customer session.

`GET /api/cart` → `{ items: [{ book_id, title, unit_price_amount, currency, qty, line_total_amount, available }], subtotal_amount, currency }`. Prices are current book prices, not a promise. The promise is the order snapshot.

`POST /api/cart/items` `{ book_id, qty }` adds that many, capped by `available`.

`PATCH /api/cart/items/{book_id}` `{ qty }` sets qty. `qty < 1` is `validation_error`; delete is the remove path.

`DELETE /api/cart/items/{book_id}` removes the line.

### Orders

`POST /api/orders` with header `Idempotency-Key`.

No body prices. Server reads the cart, recomputes totals, reserves stock, inserts the order as `pending_payment`, empties the cart.

`201` `{ id, order_number, status, currency, total_amount, hold_expires_at, items: [{ title, unit_price_amount, qty, line_total_amount }] }`.

Same user and same key with the same cart hash returns the original order. Same key with a different cart hash returns `409` `conflict`.

`GET /api/orders` and `GET /api/orders/{id}` are scoped to the current user. Detail includes payment summaries `{ id, attempt, status, reason_code, amount, expires_at, bill_number }` and not the raw QR on the history page.

`POST /api/orders/{id}/cancel` allowed only for `pending_payment`. Releases stock.

### Payments

`POST /api/orders/{id}/payments` creates an attempt.

Conditions: caller owns the order, status is `pending_payment`, hold has not ended, Bakong is configured, no other `pending` payment for this order.

Server sets amount from the order. Client body is ignored if present.

`201`:

```json
{
  "id": "…",
  "status": "pending",
  "amount": 1999,
  "currency": "USD",
  "bill_number": "BS000042-1",
  "qr_payload": "00020101…",
  "expires_at": "2026-11-18T08:20:00Z",
  "order_status": "pending_payment"
}
```

The page turns `qr_payload` into a QR image. `qr_md5` stays on the server.

SDK inputs: merchant fields from env, currency USD, amount as a two-decimal decimal, `billNumber` = `bill_number` (max 25), `purposeOfTransaction` short of 25 characters such as `Books BS000042-1`, `storeLabel` `Bookshop`, `terminalLabel` `WEB`, `expirationTimestamp` unix milliseconds equal to `expires_at`. Dynamic QR means amount greater than zero, which requires that timestamp (SDK error 45 if missing, 50 if in the past).

`GET /api/payments/{id}` caller must own the order (admin may read any). Response is status, reason, expires_at, amount, currency, order_id, order_status. If status is still `pending` and `last_checked_at` is older than 5 seconds, this request runs `reconcile_payment` once before answering. That keeps single-process dev working when the worker is stopped.

`GET /api/orders/{id}/payments` lists attempts, oldest first.

### Admin

Prefix `/api/admin`, role `admin`.

`GET /api/admin/summary` → `{ orders_today, payments: { pending, success, failed, expired }, low_stock: [{ id, title, available }], bakong_auth_error: true }`.

Books: `GET` list, `POST` create, `PATCH /api/admin/books/{id}` for text, price, active flag. `PATCH /api/admin/books/{id}/stock` `{ stock_qty }` absolute on-hand. Reject if `stock_qty < reserved_qty`.

Categories: `GET`, `POST`, `PATCH`, `DELETE`.

`GET /api/admin/orders?status=` and `GET /api/admin/orders/{id}`.

`POST /api/admin/orders/{id}/fulfill` only from `paid` to `fulfilled`.

`GET /api/admin/transactions?status=` filters the four payment statuses. Each item includes ids, bill number, amount, reason, `bakong_hash`, timestamps.

`POST /api/admin/transactions/{id}/recheck` runs `reconcile_payment` and returns the payment. It does not accept a status in the body.

### Health

`GET /api/health` → `{ "ok": true, "db": true }`. It does not call Bakong.

## KHQR checkout sequence

```mermaid
sequenceDiagram
  participant C as Customer
  participant A as FastAPI
  participant D as Postgres
  participant S as KHQR SDK
  participant B as Bakong

  C->>A: POST /api/orders
  A->>D: Lock books, reserve stock, insert order
  A-->>C: pending_payment
  C->>A: POST /api/orders/{id}/payments
  A->>S: generateMerchant
  S-->>A: qr, md5
  A->>S: verify
  A->>D: insert payment pending
  A-->>C: qr_payload, amount, expires_at
  loop every 3s until terminal
    C->>A: GET /api/payments/{id}
    A->>B: POST /v1/check_transaction_by_md5
    B-->>A: success, not found, or failed
    A->>D: update payment and maybe order
    A-->>C: status
  end
```

The loop's Bakong call is skipped when the row is already terminal or when it was checked less than 5 seconds ago. The worker runs the same reconcile every few seconds for rows that nobody is polling.

Step by step:

1. Customer confirms checkout. `POST /api/orders` snapshots lines and reserves stock. Status `pending_payment`. Cart is empty. If the idempotency key repeats, return the same order.
2. Pay page calls `POST /api/orders/{id}/payments`. API builds merchant fields, expiration, and bill number. The SDK returns `qr` and `md5`. API verifies the string, then inserts `payments` as `pending` with that `qr_md5`.
3. Browser renders the QR and the dollar amount from `amount`, plus a countdown to `expires_at`.
4. Browser polls `GET /api/payments/{id}` about every 3 seconds.
5. Reconcile calls `POST {BAKONG_BASE_URL}/v1/check_transaction_by_md5` with header `Authorization: Bearer <BAKONG_TOKEN>` and body `{ "md5": "<qr_md5>" }`. **confirm against current Bakong docs** (path, auth header, and error codes).
6. Not found and not expired: stay `pending`. The pay page keeps showing the QR.
7. Success payload: lock the payment row. Re-read status. If it is still the one `pending` row, compare amount, currency, and credited account. On match, set payment `success`, order `paid`, `paid_at`, stock `committed`.
8. Bakong failed, or success that fails a check: set payment `failed` and the reason. Leave the order `pending_payment` so the customer can create another attempt. The new attempt is a new QR and a new md5. Do not reuse an expired payload.
9. `now >= expires_at` and Bakong still says not found: payment `expired`. If `now >= hold_expires_at` and there is no `success` payment, order `expired` and stock `released`. The pay page tells the customer the QR expired and, while the hold remains, offers a new QR.
10. A Bakong success that shows up after release does not mark the order paid. It is `failed` / `paid_after_expiry` with the hash saved, for a human to reconcile. v1 has no refund call.

Stop polling the browser on `success`, `failed`, and `expired`. Stop calling Bakong for that row on those same states, except an explicit admin recheck of a non-success row.

Manual fallback from the integration guide: if the window ends and the customer shows a receipt in their bank app, the admin uses Recheck, which only trusts a new Bakong response. v1 does not type in a hash and force `paid`.

## Security notes for a learning project

- Secrets stay in `bookshop-bakong-khqr-backend/.env`. That repo's `.env.example` has blanks. Neither GitHub repository sees `BAKONG_TOKEN`, `JWT_SECRET`, or the admin password. `bookshop-bakong-khqr` stores only the API base URL. Logs drop `Authorization` headers.
- The browser is not a source of payment truth. Ignored fields: client `amount`, `currency`, `status`, `paid`, and `md5`. Status changes only inside `reconcile_payment` after a Bakong response or a local expiry.
- Prices on the order are computed from `books.price_amount` at checkout, then copied onto `order_items`. Later catalog edits do not change open orders.
- Idempotency-Key on order create. Partial unique indexes stop two success rows and two live QRs. `bakong_hash` unique stops one Bakong transaction from settling two orders. `stock_state` stops double release.
- Reconcile locks the payment row and updates `pending` → terminal with a conditional update so two polls cannot both commit stock.
- Session cookie is `HttpOnly`. FastAPI checks `role` on admin routes. Customer queries always filter `user_id`.
- GET handlers do not change stock. The status GET may call Bakong, which is a read of NBC plus a state transition from NBC's answer, not from the query string.
- Rate-limit login attempts and admin recheck in the app process (a small in-memory limit is enough here). Status polls are cheap when `last_checked_at` is fresh.
- SQL through SQLAlchemy parameters. Password hashing with Argon2.
- CORS is the single web origin. Do not turn on `*` with credentials.
- Compose in `bookshop-bakong-khqr-backend` publishes Postgres for learning. A shared machine should not expose `5432`.
- The QR string is meant to be scanned. Showing it to the paying user is the product. Do not add an endpoint that lists other users' `qr_payload`.

## Suggested repo layout

Two repositories. This design file stays in the project notes. It does not have to live in either app repo. The HTTP surface in this document is the only shared contract. Each repo owns its own types.

`bookshop-bakong-khqr-backend` owns Compose and builds both images. Clone the repos as siblings (the default web context is `../bookshop-bakong-khqr`):

```text
bookshop-bakong-khqr-backend/                       # git repo
  docker-compose.yml                # db, api, worker, and web
  Dockerfile                        # Python plus Node, npm install bakong-khqr
  .env.example
  .env                              # gitignored
  README.md                         # env names, compose, state machine pointer
  requirements.txt
  app/
    main.py
    config.py
    db.py
    models.py
    routers/
      auth.py
      catalog.py
      cart.py
      orders.py
      payments.py
      admin.py
    services/
      inventory.py
      orders.py
      khqr.py                       # subprocess to the official SDK
      bakong.py                     # BakongClient protocol, HTTP client, fake
      reconcile.py
    worker.py
  khqr_generate.mjs                 # stdin JSON → stdout qr, md5
  tests/
    test_inventory.py
    test_reconcile.py
    test_orders.py
  postman/
    bookshop.postman_collection.json
    local.postman_environment.json

bookshop-bakong-khqr/                       # git repo, sibling checkout
  Dockerfile
  package.json
  .env.example                      # NEXT_PUBLIC_API_URL only
  .env.local                        # gitignored
  README.md                         # how to point at bookshop-bakong-khqr-backend
  app/
    page.tsx
    books/[id]/page.tsx
    cart/page.tsx
    checkout/page.tsx
    orders/page.tsx
    orders/[id]/page.tsx
    orders/[id]/pay/page.tsx
    login/page.tsx
    register/page.tsx
    admin/...
```

Compose in `bookshop-bakong-khqr-backend` (shape, not a full file):

- `db`: `postgres:16`.
- `api` and `worker`: `build: .` (this repo). Worker command runs `app.worker`. Same image, different command.
- `web`: `build.context` is `${BOOKSHOP_WEB_CONTEXT:-../bookshop-bakong-khqr}`. `depends_on: api`. Set `NEXT_PUBLIC_API_URL=http://localhost:8000` for the browser.

Run the full stack from `bookshop-bakong-khqr-backend`:

```text
docker compose up --build
```

That builds `api` and `worker` from `bookshop-bakong-khqr-backend` and `web` from the sibling `bookshop-bakong-khqr` checkout. Override the web path with `BOOKSHOP_WEB_CONTEXT` when the clone is not next door.

UI loop without rebuilding the web image: from `bookshop-bakong-khqr-backend`, `docker compose up db api worker`, and in `bookshop-bakong-khqr`, `npm run dev` with `NEXT_PUBLIC_API_URL=http://localhost:8000`.

Postman lives in `bookshop-bakong-khqr-backend`. Collection folders: auth, catalog, cart, checkout, payment status, admin. The environment holds `baseUrl` and nothing from Bakong. A note in the payment folder says Bakong is called by the API, not by Postman. Do not add a saved Bearer token for NBC.

Tests live in `bookshop-bakong-khqr-backend`. They use `FakeBakongClient` with scripted not-found, success, failed, and mismatch. API CI does not call NBC. Web CI does not need Postgres.

## Phased build

Each phase is done when its check passes with Compose running from `bookshop-bakong-khqr-backend`. The web check is either the compose `web` service or `npm run dev` in `bookshop-bakong-khqr`. Later phases do not rewrite earlier URLs. Land the API change before the page that calls it.

**0 — Skeleton.** Create both repositories. From `bookshop-bakong-khqr-backend`, Compose starts `db` and `api`. `GET /api/health` hits Postgres. Alembic (or equivalent) runs. `bookshop-bakong-khqr` home renders. API `.env.example` committed and `.env` ignored. Web `.env.example` is only `NEXT_PUBLIC_API_URL`.

**1 — Catalog.** `bookshop-bakong-khqr-backend`: tables for users, categories, books, seed data, list, search, and detail. `bookshop-bakong-khqr`: grid and book page. `available` matches. Admin can wait.

**2 — Auth.** `bookshop-bakong-khqr-backend`: register, login, logout, `me`, cookie, seed admin from env. `bookshop-bakong-khqr`: login and register forms. Cookie round-trip from the Next.js origin to the API origin.

**3 — Cart.** `bookshop-bakong-khqr-backend`: add, change qty, remove. `bookshop-bakong-khqr`: cart page. Subtotal comes from the API. Qty cannot exceed `available`.

**4 — Orders without KHQR.** `bookshop-bakong-khqr-backend`: checkout creates `pending_payment`, reserves stock, clears the cart, repeats safely with the same idempotency key, cancel releases stock. A test shows two checkouts cannot reserve the last copy twice. `bookshop-bakong-khqr`: checkout page, and a pay page that shows the amount and "QR not wired yet".

**5 — Local QR.** `bookshop-bakong-khqr-backend` image runs `bakong-khqr`. Create payment writes `qr` and `md5`. The worker flips the attempt to `expired` at `expires_at`. Fake client returns not found. A new attempt after expiry mints a new bill number. `bookshop-bakong-khqr`: pay page renders the QR and the countdown.

**6 — Bakong verify.** `bookshop-bakong-khqr-backend`: HTTP `BakongClient` calls `check_transaction_by_md5`. Reconcile implements the mapping table, including mismatch and `paid_after_expiry`. One sandbox payment in USD, started from `bookshop-bakong-khqr`, for the order total moves the order to `paid` and decrements stock. **confirm against current Bakong docs** while wiring the URL, token, and account-id comparison.

**7 — Admin.** `bookshop-bakong-khqr-backend`: dashboard counts, book and category CRUD, stock patch, order list, fulfill, transaction filter for the four statuses, recheck. `bookshop-bakong-khqr`: the `/admin` pages that call those routes.

**8 — History and errors.** `bookshop-bakong-khqr-backend`: customer order list and detail include every attempt, `payment_events` written for each branch, Postman collection covers the happy path and expiry, README lists env names and points at this design for the state machine. `bookshop-bakong-khqr`: order history pages, README points at `bookshop-bakong-khqr-backend` for Compose and secrets.

Suggested pytest focus in `bookshop-bakong-khqr-backend` for phases 4 and 6: reservation race, idempotency replay, success commits stock once, mismatch does not, expiry releases once, second success is `duplicate_payment`.

## What this plan deliberately leaves out

- Refunds, partial capture, and static KHQR. The MD5 status API is for dynamic QR. **confirm against current Bakong docs** before adding any other Open API method.
- Deeplink and push notifications.
- KHR, tax, shipping, and guest checkout.
- Uploading cover files. `cover_url` is enough.
- A production deploy, custom domain, or real merchant onboarding. Those follow NBC's current registration steps, not this document.
