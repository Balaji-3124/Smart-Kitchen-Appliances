import Link from "next/link";
import { guidesApi } from "@/lib/api/content";
import { GuideCard } from "@/components/content/ContentCard";
import { EmptyState, ErrorState, PageShell } from "@/components/ui/PageShell";

export default async function GuidesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; search?: string }>;
}) {
  const params = await searchParams;
  let guides;
  try {
    guides = await guidesApi.list({ page: Number(params.page ?? 1), search: params.search });
  } catch {
    return <PageShell title="Buying Guides"><ErrorState /></PageShell>;
  }
  return (
      <PageShell title="Buying Guides" intro="Practical, evidence-based help for choosing kitchen appliances.">
        <form action="/buying-guides" className="mb-8 flex gap-3">
          <input name="search" defaultValue={params.search} aria-label="Search guides" className="w-full max-w-md rounded-xl border border-border px-4 py-3" placeholder="Search guides" />
          <button className="rounded-xl bg-brand px-5 font-semibold text-white">Search</button>
        </form>
        {guides.results.length ? <div className="grid gap-6 md:grid-cols-3">{guides.results.map((guide) => <GuideCard key={guide.id} guide={guide} />)}</div> : <EmptyState title="No guides found" />}
        {guides.next && <Link href={`/buying-guides?page=${Number(params.page ?? 1) + 1}`} className="mt-8 inline-block rounded-xl bg-brand px-5 py-3 text-white">Next page</Link>}
      </PageShell>
  );
}
