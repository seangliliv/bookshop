import { Suspense } from "react";
import { CatalogBrowser } from "@/components/catalog-browser";

export default function HomePage() {
  return (
    <Suspense fallback={<p className="text-ink/70">Loading the shelf…</p>}>
      <CatalogBrowser />
    </Suspense>
  );
}
