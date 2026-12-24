import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { productsApi } from "@/lib/api/catalog";
import { reviewsApi } from "@/lib/api/forms";
import { PageShell } from "@/components/ui/PageShell";
import { ProductGrid } from "@/components/products/ProductCard";
import ReviewForm from "@/components/reviews/ReviewForm";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const product = await productsApi.detail(slug);
    return {
      title: product.seo_title || product.name,
      description: product.seo_description || product.short_description,
      alternates: { canonical: `/appliances/${slug}` },
    };
  } catch {
    return { title: "Product not found" };
  }
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let product;
  try {
    product = await productsApi.detail(slug);
  } catch {
    notFound();
  }
  const [reviews, related] = await Promise.all([
    reviewsApi.list(product.id).catch(() => null),
    productsApi.list({ category: product.category_slug }).catch(() => null),
  ]);
  const affiliateUrl = (() => {
    try {
      const url = new URL(product.affiliate_url);
      return url.protocol === "https:" ? url.toString() : null;
    } catch {
      return null;
    }
  })();

  return (
    <PageShell title={product.name} intro={`${product.brand_name} · ${product.category_name}`}>
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-3xl bg-surface-secondary">
          {product.main_image ? (
            <Image src={product.main_image} alt={product.name} fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-contain p-8" />
          ) : (
            <div className="flex h-full items-center justify-center text-text-muted">Image unavailable</div>
          )}
        </div>
        <div>
          <p className="text-3xl font-bold">₹{Number(product.price).toLocaleString("en-IN")}</p>
          {product.average_rating && <p className="mt-3 text-sm">★ {Number(product.average_rating).toFixed(1)} · {product.review_count} reviews</p>}
          <p className="mt-6 leading-7 text-text-secondary">{product.description || product.short_description}</p>
          {affiliateUrl && (
            <a href={affiliateUrl} target="_blank" rel="sponsored noopener noreferrer" className="mt-7 inline-block rounded-xl bg-brand px-6 py-3 font-semibold text-white">
              Visit affiliate store
            </a>
          )}
          <p className="mt-3 text-xs text-text-secondary">Affiliate links may earn a commission at no extra cost to you.</p>
        </div>
      </div>
      {Object.keys(product.specifications).length > 0 && (
        <section className="mt-12">
          <h2 className="text-2xl font-bold">Specifications</h2>
          <dl className="mt-5 grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2">
            {Object.entries(product.specifications).map(([key, value]) => (
              <div key={key} className="bg-surface p-4"><dt className="text-sm text-text-secondary">{key}</dt><dd className="mt-1 font-semibold">{String(value)}</dd></div>
            ))}
          </dl>
        </section>
      )}
      <section className="mt-12">
        <h2 className="text-2xl font-bold">Approved reviews</h2>
        <div className="mt-5 space-y-4">
          {reviews?.results.map((review) => (
            <article key={review.id} className="rounded-2xl border border-border bg-surface p-5">
              <p className="font-semibold">{review.reviewer_name} · ★ {review.rating}</p>
              <h3 className="mt-2 font-semibold">{review.title}</h3>
              <p className="mt-2 text-sm leading-6 text-text-secondary">{review.review}</p>
            </article>
          ))}
          {!reviews?.results.length && <p className="text-text-secondary">No approved reviews yet.</p>}
        </div>
        <ReviewForm productId={product.id} />
      </section>
      {related?.results.length ? (
        <section className="mt-12">
          <h2 className="text-2xl font-bold">Related products</h2>
          <div className="mt-5"><ProductGrid products={related.results.filter((item) => item.id !== product.id).slice(0, 4)} /></div>
        </section>
      ) : null}
    </PageShell>
  );
}
