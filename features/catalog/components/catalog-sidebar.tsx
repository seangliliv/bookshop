"use client";

import type { CatalogState, Category, UpdateCatalogState } from "../types";
import { Stars } from "./catalog-icons";

type CatalogSidebarProps = {
  state: CatalogState;
  update: UpdateCatalogState;
  reset: () => void;
  departments: Category[];
  categoryOptions: string[];
};

export function CatalogSidebar({ state, update, reset, departments, categoryOptions }: CatalogSidebarProps) {
  function applyPriceRange(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const min = Number(state.minPrice);
    const max = Number(state.maxPrice);
    if (Number.isFinite(min) && Number.isFinite(max) && min <= max) {
      update("appliedRange", [min, max]);
      update("page", 1);
    }
  }

  return (
    <aside className="aside" id="departments">
      <div className="aside-head">
        <h2>▾ Refine Archive</h2>
        <button className="reset" type="button" onClick={reset}>Reset</button>
      </div>
      <h3>DEPARTMENT</h3>
      {departments.map((dept) => (
        <button
          key={dept.name}
          type="button"
          className={state.department === dept.name ? "dept on" : "dept"}
          onClick={() => {
            update("department", dept.name);
            update("deptFilters", true);
            update("page", 1);
          }}
        >
          <span>{state.department === dept.name ? <i className="dot" /> : null}{dept.name}</span>
          <em>{dept.count}</em>
        </button>
      ))}

      <h3>CATEGORY</h3>
      <button
        type="button"
        className={!state.categoryFilters || state.category === "all" ? "dept on" : "dept"}
        onClick={() => {
          update("category", "all");
          update("categoryFilters", false);
          update("page", 1);
        }}
      >
        <span>All Categories</span>
      </button>
      {categoryOptions.map((category) => (
        <button
          key={category}
          type="button"
          className={state.categoryFilters && state.category === category ? "dept on" : "dept"}
          onClick={() => {
            update("category", category);
            update("categoryFilters", true);
            update("page", 1);
          }}
        >
          <span>{state.categoryFilters && state.category === category ? <i className="dot" /> : null}{category}</span>
        </button>
      ))}

      <div className="price-label">
        <h3 style={{ marginBottom: 0 }}>PRICE SPECTRUM</h3>
        <b>៛0 - ៛200,000</b>
      </div>
      <div className="track" aria-hidden>
        <div className="bar" />
        <div className="fill" />
        <i style={{ left: "10%" }} />
        <i style={{ left: "50%" }} />
      </div>
      <form className="price-row" onSubmit={applyPriceRange}>
        <label className="money">
          ៛<input
            aria-label="Minimum price"
            value={state.minPrice}
            onChange={(event) => update("minPrice", event.target.value)}
          />
        </label>
        <span>—</span>
        <label className="money">
          ៛<input
            aria-label="Maximum price"
            value={state.maxPrice}
            onChange={(event) => update("maxPrice", event.target.value)}
          />
        </label>
        <button className="go" type="submit">Go</button>
      </form>

      <h3>FULFILLMENT</h3>
      <label className={state.inStock ? "check on" : "check"}>
        <input type="checkbox" checked={state.inStock} onChange={(event) => update("inStock", event.target.checked)} />
        <b>In Stock</b><em>108</em>
      </label>
      <label className="check">
        <input type="checkbox" checked={state.express} onChange={(event) => update("express", event.target.checked)} />
        <b>Phnom Penh Express (Same Day)</b><em>84</em>
      </label>
      <label className="check">
        <input type="checkbox" checked={state.preorder} onChange={(event) => update("preorder", event.target.checked)} />
        <b>Pre-order Special</b><em>12</em>
      </label>

      <h3>LANGUAGE</h3>
      <label className="check">
        <input type="checkbox" checked={state.english} onChange={(event) => update("english", event.target.checked)} />
        <b>English Editions</b><em>92</em>
      </label>
      <label className={state.khmer ? "check on" : "check"}>
        <input type="checkbox" checked={state.khmer} onChange={(event) => update("khmer", event.target.checked)} />
        <b>Khmer Language (ភាសាខ្មែរ)</b><em>32</em>
      </label>
      <label className="check">
        <input type="checkbox" checked={state.bilingual} onChange={(event) => update("bilingual", event.target.checked)} />
        <b>Bilingual Parallel Text</b><em>18</em>
      </label>

      <h3>BINDING FORMAT</h3>
      <label className={state.paperback ? "check on" : "check"}>
        <input type="checkbox" checked={state.paperback} onChange={(event) => update("paperback", event.target.checked)} />
        <b>Paperback</b><em>96</em>
      </label>
      <label className="check">
        <input type="checkbox" checked={state.cloth} onChange={(event) => update("cloth", event.target.checked)} />
        <b>Clothbound Hardcover</b><em>22</em>
      </label>
      <label className="check">
        <input type="checkbox" checked={state.collector} onChange={(event) => update("collector", event.target.checked)} />
        <b>Special Collector&apos;s Edition</b><em>6</em>
      </label>

      <h3>RATING FILTER</h3>
      <label className="stars-row">
        <input type="radio" name="rating" checked={state.minRating === 4} onChange={() => { update("minRating", 4); update("page", 1); }} />
        <Stars value={4} /> &amp; up (86)
      </label>
      <label className="stars-row">
        <input type="radio" name="rating" checked={state.minRating === 3} onChange={() => { update("minRating", 3); update("page", 1); }} />
        <Stars value={3} /> &amp; up (114)
      </label>

      <div className="khqr">
        <span aria-hidden>▣</span>
        <div>
          <strong>Bakong KHQR Ready</strong>
          <p>Instant zero-fee scan via ABA, ACLEDA, Wing</p>
        </div>
      </div>
    </aside>
  );
}
