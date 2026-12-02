"use client";

import { useCatalog } from "../hooks/use-catalog";
import { SiteHeader } from "./site-header";

export function SiteNavigation() {
  const { state, update } = useCatalog();

  return <SiteHeader state={state} update={update} />;
}
