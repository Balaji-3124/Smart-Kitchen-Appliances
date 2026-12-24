import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { guidesApi } from "@/lib/api/content";
import { sanitizeRichText } from "@/lib/sanitize";
import { PageShell } from "@/components/ui/PageShell";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  try {
    const guide = await guidesApi.detail(slug);
    return { title: guide.seo_title || guide.title, description: guide.seo_description || guide.description };
  } catch {
    return { title: "Guide not found" };
  }
}

export default async function GuideDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let guide;
  try {
    guide = await guidesApi.detail(slug);
  } catch {
    notFound();
  }
  return (
    <PageShell title={guide.title} intro={guide.description}>
      {guide.featured_image && <div className="relative mb-8 aspect-[16/7] overflow-hidden rounded-3xl"><Image src={guide.featured_image} alt={guide.title} fill sizes="100vw" className="object-cover" /></div>}
      <article className="prose max-w-none rounded-2xl border border-border bg-surface p-6 sm:p-10" dangerouslySetInnerHTML={{ __html: sanitizeRichText(guide.content) }} />
    </PageShell>
  );
}
