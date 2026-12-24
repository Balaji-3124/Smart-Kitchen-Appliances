import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { blogsApi } from "@/lib/api/content";
import { sanitizeRichText } from "@/lib/sanitize";
import { PageShell } from "@/components/ui/PageShell";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  try {
    const post = await blogsApi.detail(slug);
    return { title: post.seo_title || post.title, description: post.seo_description || post.excerpt, openGraph: { images: post.featured_image ? [post.featured_image] : [] } };
  } catch {
    return { title: "Article not found" };
  }
}

export default async function BlogDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let post;
  try {
    post = await blogsApi.detail(slug);
  } catch {
    notFound();
  }
  return (
    <PageShell title={post.title} intro={post.excerpt}>
      {post.featured_image && <div className="relative mb-8 aspect-[16/7] overflow-hidden rounded-3xl"><Image src={post.featured_image} alt={post.title} fill sizes="100vw" className="object-cover" /></div>}
      <p className="mb-6 text-sm text-text-secondary">{post.category_name} · {post.author} · {post.published_at ? new Date(post.published_at).toLocaleDateString() : ""}</p>
      <article className="prose max-w-none rounded-2xl border border-border bg-surface p-6 sm:p-10" dangerouslySetInnerHTML={{ __html: sanitizeRichText(post.content) }} />
    </PageShell>
  );
}
