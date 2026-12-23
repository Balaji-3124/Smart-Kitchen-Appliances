
import { Suspense } from "react";
import SearchPageClient from "./SearchPageClient";

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-background">
          <p className="text-sm font-medium text-text-secondary">
            Loading search...
          </p>
        </main>
      }
    >
      <SearchPageClient />
    </Suspense>
  );
}
