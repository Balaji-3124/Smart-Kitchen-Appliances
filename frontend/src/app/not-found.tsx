import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-[60vh] bg-background px-5 py-20 text-center">
      <h1 className="text-5xl font-bold">404</h1>
      <p className="mt-4 text-text-secondary">The requested page could not be found.</p>
      <Link href="/" className="mt-6 inline-block rounded-xl bg-brand px-5 py-3 font-semibold text-white">Back home</Link>
    </main>
  );
}
