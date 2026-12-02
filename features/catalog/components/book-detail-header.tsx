"use client";

import { useCatalog } from "../hooks/use-catalog";
import { SiteHeader } from "./site-header";

export function BookDetailHeader() {
  const { state, update } = useCatalog();

  return <SiteHeader state={state} update={update} />;
}
