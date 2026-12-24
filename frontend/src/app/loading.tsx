export default function Loading() {
  return (
    <main className="min-h-[60vh] bg-background px-5 py-16">
      <div className="mx-auto max-w-7xl animate-pulse">
        <div className="h-10 w-64 rounded bg-border" />
        <div className="mt-5 h-5 w-full max-w-xl rounded bg-border" />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => <div key={index} className="h-72 rounded-2xl bg-border" />)}
        </div>
      </div>
    </main>
  );
}
