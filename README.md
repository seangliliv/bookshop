# Shine Book shop

## Project structure

- `app/` contains Next.js routes, the root layout, and global styles.
- `features/catalog/` contains the catalog feature:
  - `components/` holds the page sections and reusable catalog UI.
  - `data/` contains the sample book catalog and filter facets.
  - `hooks/` owns catalog state and pagination.
  - `lib/` contains pure catalog filtering, sorting, and formatting helpers.
  - `types.ts` defines catalog domain types.
- `features/cart/` contains the shared cart provider, cart state, and shopping bag page.
  Cart contents are saved in the browser's local storage.
- `features/checkout/` is the checkout feature boundary.
- `features/payment/` contains payment and payment-result UI boundaries.
- `features/orders/` contains customer order-history UI boundaries.
- `features/auth/` contains login, registration, and password-recovery UI boundaries.
- `public/` contains static images and book covers.

The login and registration screens use a same-origin Next.js auth proxy that
forwards requests to the configured production authentication API. Configure
backend routes and the login identifier field through `.env.local.example`.
Successful login/register responses can provide an access token and user object
under common response fields; these are stored in browser local storage.
Forgot-password and reset-password remain to be connected to their backend
endpoints.

For the current Vercel backend, set `AUTH_API_BASE_URL` and
`NEXT_PUBLIC_API_URL` to `xxxx` is used by catalog requests; server-only auth variables
need to be configured again in the frontend hosting provider for production.

The corresponding routes are available in `app/checkout`, `app/payment`,
`app/orders`, `app/login`, `app/register`, `app/forgot-password`, and
`app/reset-password`. These route entry points are intentionally thin and
delegate feature UI to `features/`; newly added placeholder screens are ready
for design/behavior implementation.

Keep route files in `app/` thin. Add catalog behavior to the catalog feature rather
than putting data and UI logic back into a single page component.

## Development

```sh
npm install
npm run dev
```

Create a production build with `npm run build`.
