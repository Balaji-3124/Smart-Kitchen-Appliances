import Link from "next/link";
import { blogsApi } from "@/lib/api/content";
import { BlogCard } from "@/components/content/ContentCard";
import { EmptyState, ErrorState, PageShell } from "@/components/ui/PageShell";

export default async function BlogPage({ searchParams }: { searchParams: Promise<{ page?: string; search?: string }> }) {
  const params = await searchParams;
  let posts;
  try {
    posts = await blogsApi.list({ page: Number(params.page ?? 1), search: params.search });
  } catch {
    return <PageShell title="Kitchen Appliance Blog"><ErrorState /></PageShell>;
  }
  return (
      <PageShell title="Kitchen Appliance Blog" intro="Useful stories, reviews and practical kitchen advice.">
        <form action="/blog" className="mb-8 flex gap-3">
          <input name="search" defaultValue={params.search} aria-label="Search blog" className="w-full max-w-md rounded-xl border border-border px-4 py-3" placeholder="Search articles" />
          <button className="rounded-xl bg-brand px-5 font-semibold text-white">Search</button>
        </form>
        {posts.results.length ? <div className="grid gap-6 md:grid-cols-3">{posts.results.map((post) => <BlogCard key={post.id} post={post} />)}</div> : <EmptyState title="No articles found" />}
        {posts.next && <Link href={`/blog?page=${Number(params.page ?? 1) + 1}`} className="mt-8 inline-block rounded-xl bg-brand px-5 py-3 text-white">Next page</Link>}
      </PageShell>
  );
}
