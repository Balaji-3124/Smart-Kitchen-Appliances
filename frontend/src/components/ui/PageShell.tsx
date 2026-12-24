import type { ReactNode } from "react";

export function PageShell({
  title,
  intro,
  children,
}: {
  title: string;
  intro?: string;
  children: ReactNode;
}) {
  return (
    <main className="min-h-screen bg-background px-5 py-10 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 max-w-3xl">
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-5xl">
            {title}
          </h1>
          {intro && (
            <p className="mt-4 text-base leading-7 text-text-secondary">{intro}</p>
          )}
        </header>
        {children}
      </div>
    </main>
  );
}

export function EmptyState({
  title = "Nothing found",
  description = "Try changing your filters or check back later.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-surface px-6 py-12 text-center">
      <h2 className="text-xl font-semibold">{title}</h2>
      <p className="mt-2 text-sm text-text-secondary">{description}</p>
    </div>
  );
}

export function ErrorState({ message }: { message?: string }) {
  return (
    <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-800">
      {message ?? "Unable to load this content. Please try again."}
    </div>
  );
}
