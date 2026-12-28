// "use client";

// import type { ComponentProps } from "react";
// import Link from "next/link";
// import type { ProductGrid } from "@/components/products/ProductCard";
// import ImageCarousel from "@/components/common/ImageCarousel";

// type TrendingProductsProps = {
//   products: ComponentProps<typeof ProductGrid>["products"];
// };

// type Product = TrendingProductsProps["products"][number];

// function ProductCard({ product }: { product: Product }) {
//   const rating = Number(product.average_rating);

//   const hasRating =
//     Number(product.review_count ?? 0) > 0 &&
//     product.average_rating != null &&
//     Number.isFinite(rating);

//   return (
//     <div
//       className="group flex min-w-0 flex-[0_0_160px] snap-start flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)] p-2 transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:shadow-[var(--shadow)] focus-within:shadow-[var(--shadow)] motion-reduce:transform-none motion-reduce:transition-none sm:flex-[0_0_185px] lg:flex-1"
//     >
//       <ImageCarousel
//         mainImage={product.main_image}
//         gallery={product.gallery ?? []}
//         alt={product.name}
//         interval={3000}
//         className="h-24 w-full rounded-xl bg-[var(--surface-secondary)] sm:h-28"
//         imageClassName="object-contain p-2 transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transform-none motion-reduce:transition-none"
//         showDots
//         autoPlay
//       />

//       <div className="flex flex-1 flex-col px-1.5 pb-1 pt-3 sm:px-2">
//         <div className="flex items-center justify-between gap-1">
//           <p className="min-w-0 truncate text-xs font-medium text-[var(--text-secondary)]">
//             {product.brand_name || "Brand"}
//           </p>

//           {hasRating ? (
//             <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[var(--foreground)]">
//               <span aria-hidden="true" className="text-[var(--brand)]">
//                 ★
//               </span>
//               {rating.toFixed(1)}
//             </span>
//           ) : (
//             <span className="shrink-0 text-[10px] text-[var(--text-muted)]">
//               No ratings
//             </span>
//           )}
//         </div>

//         <h3 className="mt-1 line-clamp-2 min-h-8 text-xs font-semibold leading-4 text-[var(--foreground)] sm:min-h-10 sm:text-sm sm:leading-5">
//           {product.name}
//         </h3>

//         <Link
//           href={`/appliances/${product.slug}`}
//           className="mt-auto flex items-center justify-center gap-1.5 border-t border-[var(--border)] py-2 text-center text-xs font-bold text-[var(--brand)] transition-colors hover:text-[var(--foreground)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand)]"
//         >
//           View details
//           <span
//             aria-hidden="true"
//             className="transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transform-none motion-reduce:transition-none"
//           >
//             →
//           </span>
//         </Link>
//       </div>
//     </div>
//   );
// }

// export default function TrendingProducts({
//   products,
// }: TrendingProductsProps) {
//   const trendingProducts = products.slice(0, 6);

//   if (trendingProducts.length === 0) return null;

//   return (
//     <section className="w-full">
//       <div className="rounded-[24px] border border-[var(--border)] bg-[var(--surface)] p-3 shadow-[var(--shadow)] sm:p-4">
//         <div className="mb-4 flex items-end justify-between gap-3 px-1 sm:px-2">
//           <div className="min-w-0">
//             <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--brand)]">
//               What&apos;s Hot
//             </p>

//             <h2 className="mt-1 text-xl font-bold leading-tight tracking-tight text-[var(--foreground)] sm:text-2xl">
//               Trending Products
//             </h2>
//           </div>

//           <Link
//             href="/appliances"
//             className="group inline-flex shrink-0 items-center gap-1.5 py-1 text-xs font-bold text-[var(--brand)] transition-colors hover:text-[var(--foreground)] sm:text-sm"
//           >
//             View all
//             <span
//               aria-hidden="true"
//               className="transition-transform group-hover:translate-x-1"
//             >
//               →
//             </span>
//           </Link>
//         </div>

//         <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 pb-3 pt-2 lg:gap-4">
//           {trendingProducts.map((product) => (
//             <ProductCard key={product.id} product={product} />
//           ))}
//         </div>
//       </div>
//     </section>
//   );
// }

"use client";

import type { ComponentProps } from "react";
import Link from "next/link";
import type { ProductGrid } from "@/components/products/ProductCard";
import ImageCarousel from "@/components/common/ImageCarousel";

type TrendingProductsProps = {
  products: ComponentProps<typeof ProductGrid>["products"];
};

type Product = TrendingProductsProps["products"][number];

const MIN_REVIEW_COUNT = 3;

function ProductCard({ product }: { product: Product }) {
  const rating = Number(product.average_rating);
  const reviewCount = Number(product.review_count ?? 0);

  const hasRating =
    reviewCount >= MIN_REVIEW_COUNT &&
    product.average_rating != null &&
    Number.isFinite(rating) &&
    rating > 0 &&
    rating <= 5;

  return (
    <div
      className="
        group flex min-w-[160px] flex-[0_0_160px]
        snap-start flex-col overflow-hidden rounded-2xl
        border border-[var(--border)]
        bg-[var(--surface-secondary)] p-2
        transition-[transform,box-shadow] duration-300 ease-out
        hover:-translate-y-1 hover:shadow-[var(--shadow)]
        focus-within:shadow-[var(--shadow)]
        motion-reduce:transform-none motion-reduce:transition-none
        sm:min-w-[185px] sm:flex-[0_0_185px]
        lg:flex-1
      "
    >
      <ImageCarousel
        mainImage={product.main_image}
        gallery={product.gallery ?? []}
        alt={product.name}
        interval={3000}
        className="h-24 w-full rounded-xl bg-[var(--surface-secondary)] sm:h-28"
        imageClassName="
          object-contain p-2 transition-transform duration-300
          group-hover:scale-[1.03]
          motion-reduce:transform-none motion-reduce:transition-none
        "
        showDots
        autoPlay
      />

      <div className="flex flex-1 flex-col px-1.5 pb-1 pt-3 sm:px-2">
        <p className="truncate text-xs font-medium text-[var(--text-secondary)]">
          {product.brand_name || "Brand"}
        </p>

        <h3 className="mt-1 line-clamp-2 min-h-8 text-xs font-semibold leading-4 text-[var(--foreground)] sm:min-h-10 sm:text-sm sm:leading-5">
          {product.name}
        </h3>

        {hasRating && (
          <p className="mt-2 inline-flex items-center gap-1 text-xs">
            <span aria-hidden="true" className="text-[var(--brand)]">
              ★
            </span>
            <span className="sr-only">Rating: </span>
            <span className="font-semibold text-[var(--foreground)]">
              {rating.toFixed(1)}
            </span>
            <span className="sr-only"> out of 5, </span>
            <span className="text-[var(--text-secondary)]">
              <span aria-hidden="true">({reviewCount})</span>
              <span className="sr-only">{reviewCount} reviews</span>
            </span>
          </p>
        )}

        <Link
          href={`/appliances/${product.slug}`}
          aria-label={`View details for ${product.name}`}
          className="
            mt-auto flex items-center justify-center gap-1.5
            border-t border-[var(--border)] py-2 text-center
            text-xs font-bold text-[var(--brand)]
            transition-colors hover:text-[var(--foreground)]
            focus-visible:outline-2 focus-visible:outline-offset-2
            focus-visible:outline-[var(--brand)]
          "
        >
          View details
          <span
            aria-hidden="true"
            className="
              transition-transform duration-200 group-hover:translate-x-1
              motion-reduce:transform-none motion-reduce:transition-none
            "
          >
            →
          </span>
        </Link>
      </div>
    </div>
  );
}

export default function TrendingProducts({
  products,
}: TrendingProductsProps) {
  const popularProducts = products.slice(0, 6);

  if (popularProducts.length === 0) return null;

  return (
    <section className="w-full" aria-labelledby="popular-products-heading">
      <div className="rounded-[24px] border border-[var(--border)] bg-[var(--surface)] p-3 shadow-[var(--shadow)] sm:p-4">
        <div className="mb-4 flex items-end justify-between gap-3 px-1 sm:px-2">
<div className="min-w-0">
  <h2
    id="popular-products-heading"
    className="
      text-xl font-extrabold leading-tight tracking-tight
      text-[var(--foreground)] sm:text-2xl
    "
  >
    <span className="text-[var(--brand)]">Popular</span>{" "}
    Kitchen Appliances
  </h2>

  <p
    className="
      mt-1.5 text-xs leading-relaxed
      text-[var(--text-secondary)] sm:text-sm
    "
  >
    Explore the appliances{" "}
    <span className="font-semibold text-[var(--foreground)]">
      shoppers are viewing most.
    </span>
  </p>
</div>

          <Link
            href="/appliances"
            className="
              group inline-flex shrink-0 items-center gap-1.5 py-1
              text-xs font-bold text-[var(--brand)] transition-colors
              hover:text-[var(--foreground)] sm:text-sm
              focus-visible:outline-2 focus-visible:outline-offset-2
              focus-visible:outline-[var(--brand)]
            "
          >
            View all
            <span
              aria-hidden="true"
              className="
                transition-transform group-hover:translate-x-1
                motion-reduce:transform-none motion-reduce:transition-none
              "
            >
              →
            </span>
          </Link>
        </div>

        <div
          role="region"
          aria-label="Popular kitchen appliances"
          tabIndex={0}
          className="
            flex snap-x snap-mandatory gap-3 overflow-x-auto
            px-1 pb-3 pt-2 lg:gap-4
            focus-visible:outline-2 focus-visible:outline-offset-2
            focus-visible:outline-[var(--brand)]
          "
        >
          {popularProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}