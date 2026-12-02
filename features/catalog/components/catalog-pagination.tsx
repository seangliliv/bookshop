"use client";

import type { CatalogState, UpdateCatalogState } from "../types";

export function CatalogPagination({
  state,
  pageCount,
  safePage,
  update,
}: {
  state: CatalogState;
  pageCount: number;
  safePage: number;
  update: UpdateCatalogState;
}) {
  return (
    <div className="pager">
      <div className="pager-left">
        Show per page:
        <select
          className="page-size"
          aria-label="Show per page"
          value={state.perPage}
          onChange={(event) => update("perPage", Number(event.target.value))}
        >
          <option value={8}>8</option>
          <option value={4}>4</option>
          <option value={12}>12</option>
        </select>
        of 124 titles
      </div>
      <div className="pages">
        <button
          type="button"
          onClick={() => update("page", Math.max(1, state.page - 1))}
          disabled={safePage === 1}
        >
          ‹ Previous
        </button>
        {Array.from({ length: Math.min(4, pageCount) }, (_, index) => index + 1).map((page) => (
          <button
            key={page}
            type="button"
            className={safePage === page ? "on" : ""}
            onClick={() => update("page", page)}
            aria-current={safePage === page ? "page" : undefined}
          >
            {page}
          </button>
        ))}
        <button
          type="button"
          onClick={() => update("page", Math.min(pageCount, state.page + 1))}
          disabled={safePage >= pageCount}
        >
          Next ›
        </button>
      </div>
    </div>
  );
}
