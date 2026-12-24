import { contentApi } from "@/lib/api/content";
import { ErrorState, PageShell } from "@/components/ui/PageShell";

export default async function FAQPage() {
  let faqs;
  try {
    faqs = await contentApi.faqs();
  } catch {
    return <PageShell title="Frequently Asked Questions"><ErrorState /></PageShell>;
  }
  const groups = faqs.results.reduce<Record<string, typeof faqs.results>>((acc, faq) => {
      const key = faq.category || "General";
      acc[key] = acc[key] ?? [];
      acc[key].push(faq);
      return acc;
    }, {});
  return (
      <PageShell title="Frequently Asked Questions">
        <div className="space-y-8">
          {Object.entries(groups).map(([category, items]) => (
            <section key={category}>
              <h2 className="text-xl font-bold">{category}</h2>
              <div className="mt-4 space-y-3">
                {items.map((faq) => (
                  <details key={faq.id} className="rounded-2xl border border-border bg-surface p-5">
                    <summary className="cursor-pointer font-semibold">{faq.question}</summary>
                    <p className="mt-3 leading-7 text-text-secondary">{faq.answer}</p>
                  </details>
                ))}
              </div>
            </section>
          ))}
        </div>
      </PageShell>
  );
}
