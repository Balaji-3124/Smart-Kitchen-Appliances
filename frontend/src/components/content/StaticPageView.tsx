import { notFound } from "next/navigation";
import { contentApi } from "@/lib/api/content";
import { sanitizeRichText } from "@/lib/sanitize";
import { PageShell } from "@/components/ui/PageShell";

export default async function StaticPageView({ slug }: { slug: string }) {
  let page;
  try {
    page = await contentApi.page(slug);
  } catch {
    notFound();
  }
  return (
    <PageShell title={page.title}>
      <article
        className="prose max-w-none rounded-2xl border border-border bg-surface p-6 sm:p-10"
        dangerouslySetInnerHTML={{ __html: sanitizeRichText(page.content) }}
      />
    </PageShell>
  );
}
