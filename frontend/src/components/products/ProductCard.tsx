import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/types/api";

function formatPrice(value: string): string {
  const amount = Number(value);
  return Number.isFinite(amount)
    ? new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
      }).format(amount)
    : value;
}

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="group overflow-hidden rounded-2xl border border-border bg-surface transition hover:-translate-y-1 hover:shadow-[var(--shadow)]">
      <Link href={`/appliances/${product.slug}`} className="block">
        <div className="relative aspect-[4/3] bg-surface-secondary">
          {product.main_image ? (
            <Image
              src={product.main_image}
              alt={product.name}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              className="object-contain p-5 transition group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-text-muted">
              Image unavailable
            </div>
          )}
        </div>
        <div className="p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand">
            {product.brand_name}
          </p>
          <h3 className="mt-2 line-clamp-2 font-semibold text-foreground">
            {product.name}
          </h3>
          <div className="mt-3 flex items-end justify-between gap-2">
            <p className="text-lg font-bold">{formatPrice(product.price)}</p>
            {product.average_rating && (
              <p className="text-sm text-text-secondary">
                ★ {Number(product.average_rating).toFixed(1)}
              </p>
            )}
          </div>
        </div>
      </Link>
    </article>
  );
}

export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
