// import Image from "next/image";
// import Link from "next/link";
// import type { Product } from "@/types/api";

// type FeaturedProductsProps = {
//   products: Product[];
// };

// export default function FeaturedProducts({
//   products,
// }: FeaturedProductsProps) {
//   if (!products.length) return null;

//   return (
//     <section className="mx-auto w-full max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8">
//       <div className="mb-6 flex items-end justify-between gap-3">
//         <div>
//           <p className="mb-1 text-sm font-semibold text-[#E85629]">
//             Top Picks
//           </p>
//           <h2 className="text-2xl font-bold text-[#29241F] sm:text-3xl">
//             Featured Appliances
//           </h2>
//         </div>

//         <Link
//           href="/appliances"
//           className="shrink-0 text-sm font-semibold text-[#E85629] hover:underline"
//         >
//           View All →
//         </Link>
//       </div>

//       <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6 lg:gap-4">
//         {products.map((product) => (
//           <article
//             key={product.id}
//             className="flex min-w-0 flex-col rounded-2xl border border-[#F0DFD3] bg-white p-3 sm:p-4"
//           >
//             <Link
//               href={`/appliances/${encodeURIComponent(product.slug)}`}
//               className="group relative mb-3 aspect-square overflow-hidden rounded-xl"
//               aria-label={product.name}
//             >
//               {product.main_image && (
//                 <Image
//                   src={product.main_image}
//                   alt={product.name}
//                   fill
//                   sizes="(min-width: 1024px) 16vw, (min-width: 768px) 33vw, 50vw"
//                   className="object-contain p-2 transition-transform duration-300 group-hover:scale-105"
//                 />
//               )}
//             </Link>

//             <Link
//               href={`/appliances/${encodeURIComponent(product.slug)}`}
//               className="font-semibold text-[#29241F] hover:text-[#E85629]"
//             >
//               {product.name}
//             </Link>

//             {product.average_rating !== null && (
//               <p className="mt-1 text-sm text-[#62574F]">
//                 <span className="text-amber-500">★</span>{" "}
//                 {product.average_rating} ({product.review_count})
//               </p>
//             )}

//             <p className="mt-2 font-bold text-[#29241F]">
//               ₹{Number(product.price).toLocaleString("en-IN")}
//             </p>

//             {product.affiliate_url && (
//               <a
//                 href={product.affiliate_url}
//                 target="_blank"
//                 rel="sponsored noopener noreferrer"
//                 className="mt-4 rounded-full bg-[#E85629] px-3 py-2 text-center text-sm font-semibold text-white hover:bg-[#C9441C]"
//               >
//                 Check Price →
//               </a>
//             )}
//           </article>
//         ))}
//       </div>
//     </section>
//   );
// }

import Link from "next/link";
import ImageCarousel from "@/components/common/ImageCarousel";
import type { Product } from "@/types/api";

type FeaturedProductsProps = {
  products: Product[];
};

const MIN_REVIEW_COUNT = 3;

export default function FeaturedProducts({
  products,
}: FeaturedProductsProps) {
  if (!products.length) return null;

  return (
    <section
      aria-labelledby="featured-appliances-heading"
      className="mx-auto w-full max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8"
    >
      <div className="mb-6 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <h2
            id="featured-appliances-heading"
            className="text-2xl font-extrabold leading-tight tracking-tight text-[var(--foreground)] sm:text-3xl"
          >
            <span className="text-[var(--brand)]">Featured</span>{" "}
            Appliances
          </h2>

          <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            Explore selected kitchen appliances for your home.
          </p>
        </div>

        <Link
          href="/appliances"
          className="
            inline-flex shrink-0 items-center gap-1.5 rounded-md
            py-2 text-sm font-semibold text-[var(--brand)]
            transition-colors hover:text-[var(--foreground)]
            focus-visible:outline-2 focus-visible:outline-offset-2
            focus-visible:outline-[var(--brand)]
            motion-reduce:transition-none
          "
        >
          View all
          <span aria-hidden="true">→</span>
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
        {products.map((product) => {
          const rating = Number(product.average_rating);
          const reviewCount = Number(product.review_count ?? 0);

          const hasRating =
            product.average_rating != null &&
            Number.isFinite(rating) &&
            rating > 0 &&
            rating <= 5 &&
            Number.isInteger(reviewCount) &&
            reviewCount >= MIN_REVIEW_COUNT;

          const productUrl = `/appliances/${encodeURIComponent(
            product.slug
          )}`;

          return (
            <article
              key={product.id}
              className="
                flex min-w-0 flex-col rounded-2xl
                border border-[var(--border)]
                bg-[var(--surface)]
                p-2 shadow-sm
                transition-shadow duration-200
                hover:shadow-[var(--shadow)]
                focus-within:shadow-[var(--shadow)]
                sm:p-2.5
                motion-reduce:transition-none
              "
            >
              {/* Product image - same background as card */}
              <div className="overflow-hidden rounded-xl">
                <ImageCarousel
                  mainImage={product.main_image}
                  gallery={product.gallery ?? []}
                  alt={product.name}
                  interval={3000}
                  className="aspect-[4/3] w-full rounded-xl"
                  imageClassName="object-contain p-3 sm:p-4"
                  showDots
                  autoPlay
                />
              </div>

              {/* Product information */}
              <div className="flex flex-1 flex-col px-1 pt-2.5">
                <div className="flex min-w-0 items-center justify-between gap-2">
                  {product.brand_name && (
                    <p className="min-w-0 truncate text-xs font-medium text-[var(--text-secondary)]">
                      {product.brand_name}
                    </p>
                  )}

                  {hasRating && (
                    <p className="ml-auto inline-flex shrink-0 items-center gap-1 text-xs">
                      <span
                        aria-hidden="true"
                        className="text-[var(--brand)]"
                      >
                        ★
                      </span>

                      <span className="sr-only">Rated </span>

                      <span className="font-semibold text-[var(--foreground)]">
                        {rating.toFixed(1)}
                      </span>

                      <span className="sr-only"> out of 5, </span>

                      <span className="text-[var(--text-secondary)]">
                        <span aria-hidden="true">({reviewCount})</span>

                        <span className="sr-only">
                          {reviewCount} reviews
                        </span>
                      </span>
                    </p>
                  )}
                </div>

                <h3 className="mt-1.5 text-sm font-semibold leading-snug text-[var(--foreground)] sm:text-base">
                  <Link
                    href={productUrl}
                    className="
                      rounded-sm transition-colors
                      hover:text-[var(--brand)]
                      focus-visible:outline-2
                      focus-visible:outline-offset-2
                      focus-visible:outline-[var(--brand)]
                      motion-reduce:transition-none
                    "
                  >
                    {product.name}
                  </Link>
                </h3>

                {/* CTA - aligned at bottom without extra spacer */}
                <div className="mt-auto pt-3">
                  {product.affiliate_url ? (
                    <a
                      href={product.affiliate_url}
                      target="_blank"
                      rel="sponsored nofollow noopener noreferrer"
                      aria-label={`Check price on Amazon for ${product.name} (opens in a new tab)`}
                      className="
                        inline-flex min-h-9 w-full
                        items-center justify-center
                        rounded-full bg-[var(--brand)]
                        px-2 py-2 text-center
                        text-xs font-semibold text-white
                        transition-colors
                        hover:bg-[var(--brand-hover)]
                        focus-visible:outline-2
                        focus-visible:outline-offset-2
                        focus-visible:outline-[var(--brand)]
                        motion-reduce:transition-none
                      "
                    >
                      Check on Amazon
                    </a>
                  ) : (
                    <Link
                      href={productUrl}
                      aria-label={`View details for ${product.name}`}
                      className="
                        inline-flex min-h-9 w-full
                        items-center justify-center
                        rounded-full px-2 py-2
                        text-xs font-semibold text-[var(--brand)]
                        transition-colors
                        hover:text-[var(--foreground)]
                        focus-visible:outline-2
                        focus-visible:outline-offset-2
                        focus-visible:outline-[var(--brand)]
                        motion-reduce:transition-none
                      "
                    >
                      View details
                    </Link>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}