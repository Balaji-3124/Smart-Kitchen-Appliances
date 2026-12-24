import Image from "next/image";
import Link from "next/link";
import type { BlogPost, BuyingGuide } from "@/types/api";

export function BlogCard({ post }: { post: BlogPost }) {
  return (
    <article className="overflow-hidden rounded-2xl border border-border bg-surface">
      <Link href={`/blog/${post.slug}`}>
        <div className="relative aspect-[16/9] bg-surface-secondary">
          {post.featured_image && (
            <Image
              src={post.featured_image}
              alt={post.title}
              fill
              sizes="(max-width: 768px) 100vw, 33vw"
              className="object-cover"
            />
          )}
        </div>
        <div className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand">
            {post.category_name}
          </p>
          <h3 className="mt-2 text-xl font-bold">{post.title}</h3>
          <p className="mt-3 line-clamp-3 text-sm leading-6 text-text-secondary">
            {post.excerpt}
          </p>
        </div>
      </Link>
    </article>
  );
}

export function GuideCard({ guide }: { guide: BuyingGuide }) {
  return (
    <article className="overflow-hidden rounded-2xl border border-border bg-surface">
      <Link href={`/buying-guides/${guide.slug}`}>
        <div className="relative aspect-[16/9] bg-surface-secondary">
          {guide.featured_image && (
            <Image
              src={guide.featured_image}
              alt={guide.title}
              fill
              sizes="(max-width: 768px) 100vw, 33vw"
              className="object-cover"
            />
          )}
        </div>
        <div className="p-5">
          <h3 className="text-xl font-bold">{guide.title}</h3>
          <p className="mt-3 line-clamp-3 text-sm leading-6 text-text-secondary">
            {guide.description}
          </p>
        </div>
      </Link>
    </article>
  );
}
