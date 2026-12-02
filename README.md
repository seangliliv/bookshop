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
- `public/` contains static images and book covers.

Keep route files in `app/` thin. Add catalog behavior to the catalog feature rather
than putting data and UI logic back into a single page component.

## Development

```sh
npm install
npm run dev
```

Create a production build with `npm run build`.
