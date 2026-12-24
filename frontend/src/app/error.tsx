"use client";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="min-h-[60vh] bg-background px-5 py-16">
      <div className="mx-auto max-w-xl rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
        <h1 className="text-2xl font-bold text-red-900">Something went wrong</h1>
        <p className="mt-3 text-sm text-red-800">The page could not be loaded. Please try again.</p>
        <button onClick={reset} className="mt-5 rounded-xl bg-brand px-5 py-3 font-semibold text-white">Try again</button>
      </div>
    </main>
  );
}
