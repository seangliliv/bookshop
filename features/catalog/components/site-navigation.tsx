"use client";

import { useCatalog } from "../hooks/use-catalog";
import { SiteHeader } from "./site-header";

export function SiteNavigation() {
  const { state, update, categories } = useCatalog();

  return <SiteHeader state={state} update={update} departments={categories} />;
}
