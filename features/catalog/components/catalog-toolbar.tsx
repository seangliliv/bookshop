"use client";

import type { CatalogState, UpdateCatalogState } from "../types";

export function CatalogToolbar({
  state,
  count,
  update,
}: {
  state: CatalogState;
  count: number;
  update: UpdateCatalogState;
}) {
  return (
    <section className="strip">
      <div className="strip-row">
        <p className="count">
          <b>{count}</b> books found
        </p>
        <div className="filter-search">
          <span className="mag" aria-hidden>
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
              <circle cx="7" cy="7" r="4.5" stroke="#44474d" strokeWidth="1.4" />
              <path d="M10.5 10.5 14 14" stroke="#44474d" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
          </span>
          <input
            aria-label="Filter by title, author, keyword or ISBN"
            placeholder="Filter by title, author, keyword or ISBN..."
            value={state.query}
            onChange={(event) => {
              update("query", event.target.value);
              update("page", 1);
            }}
          />
          {state.query ? (
            <button
              className="clear"
              type="button"
              aria-label="Clear filter"
              onClick={() => update("query", "")}
            >
              ×
            </button>
          ) : null}
        </div>
        <div className="controls">
          <label htmlFor="sort">Sort by:</label>
          <div className="sort">
            <select id="sort" value={state.sort} onChange={(event) => update("sort", event.target.value)}>
              <option value="best">Best Selling</option>
              <option value="rating">Top Rated</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="title">Title A–Z</option>
            </select>
          </div>
          <div className="views" role="group" aria-label="View">
            <button type="button" className={state.view === "grid" ? "on" : ""} aria-pressed={state.view === "grid"} onClick={() => update("view", "grid")} aria-label="Grid view">▦</button>
            <button type="button" className={state.view === "list" ? "on" : ""} aria-pressed={state.view === "list"} onClick={() => update("view", "list")} aria-label="List view">☰</button>
          </div>
        </div>
      </div>
      <div className="chips">
        <span className="label">Active filters:</span>
        {state.chips.map((chip) => (
          <span className="chip" key={chip}>
            {chip}
            <button
              type="button"
              aria-label={`Remove ${chip}`}
              onClick={() => update("chips", state.chips.filter((item) => item !== chip))}
            >
              ×
            </button>
          </span>
        ))}
        <button className="clear-all" type="button" onClick={() => update("chips", [])}>
          Clear All
        </button>
      </div>
    </section>
  );
}
