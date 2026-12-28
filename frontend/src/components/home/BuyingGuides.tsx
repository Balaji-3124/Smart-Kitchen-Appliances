// import Image from "next/image";
// import Link from "next/link";
// import type { ComponentProps } from "react";
// import type { GuideCard } from "@/components/content/ContentCard";
// import { EmptyState } from "@/components/ui/PageShell";

// type BuyingGuidesProps = {
//   guides: ComponentProps<typeof GuideCard>["guide"][];
// };

// const focusClass =
//   "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85629] focus-visible:ring-offset-2";

// export default function BuyingGuides({ guides }: BuyingGuidesProps) {
//   return (
//     <section className="mx-auto w-full max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8">
//       <div className="mb-6 flex items-end justify-between gap-3">
//         <div>
//           <p className="mb-1 text-sm font-semibold text-[#E85629]">
//             Shopping Advice
//           </p>
//           <h2 className="text-2xl font-bold text-[#29241F] sm:text-3xl">
//             Latest Buying Guides
//           </h2>
//         </div>

//         <Link
//           href="/buying-guides"
//           className={`shrink-0 text-sm font-semibold text-[#E85629] hover:underline ${focusClass}`}
//         >
//           View all →
//         </Link>
//       </div>

//       {guides.length ? (
//         <div className="flex flex-wrap justify-center gap-5 lg:gap-6">
//           {guides.map((guide) => {
//             const href = `/buying-guides/${encodeURIComponent(guide.slug)}`;

//             return (
//               <article
//                 key={guide.id}
//                 className="w-full max-w-[420px] md:w-[calc((100%_-_1.25rem)/2)] lg:w-[calc((100%_-_3rem)/3)]"
//               >
//                 <Link
//                   href={href}
//                   className={`group block overflow-hidden rounded-2xl bg-white shadow-sm ${focusClass}`}
//                 >
//                   {guide.featured_image && (
//                     <div className="relative aspect-[16/9] overflow-hidden bg-[#FAF7EF]">
//                       <Image
//                         src={guide.featured_image}
//                         alt={guide.title}
//                         fill
//                         sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
//                         className="object-cover transition-transform duration-500 group-hover:scale-105"
//                       />
//                     </div>
//                   )}

//                   <div className="p-5 sm:p-6">
//                     <h3 className="text-xl font-bold leading-snug text-[#29241F]">
//                       {guide.title}
//                     </h3>

//                     {guide.description && (
//                       <p className="mt-2 line-clamp-2 text-sm leading-6 text-[#62574F]">
//                         {guide.description}
//                       </p>
//                     )}

//                     <span className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-[#E85629]">
//                       Read More
//                       <span
//                         aria-hidden="true"
//                         className="inline-block transition-transform duration-300 group-hover:translate-x-1.5 group-hover:scale-125"
//                       >
//                         →
//                       </span>
//                     </span>
//                   </div>
//                 </Link>
//               </article>
//             );
//           })}
//         </div>
//       ) : (
//         <EmptyState title="No buying guides yet" />
//       )}
//     </section>
//   );
// }

import Image from "next/image";
import Link from "next/link";
import type { ComponentProps } from "react";
import type { GuideCard } from "@/components/content/ContentCard";
import { EmptyState } from "@/components/ui/PageShell";

type BuyingGuidesProps = {
  guides: ComponentProps<typeof GuideCard>["guide"][];
};

const focusClass =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-2";

export default function BuyingGuides({ guides }: BuyingGuidesProps) {
  return (
    <section
      aria-labelledby="buying-guides-heading"
      className="mx-auto w-full max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8"
    >
      <div className="mb-6 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <h2
            id="buying-guides-heading"
            className="text-2xl font-extrabold leading-tight tracking-tight text-[var(--foreground)] sm:text-3xl"
          >
            <span className="text-[var(--brand)]">Buying</span>{" "}
            Guides
          </h2>

          <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            Explore buying guides to choose the right kitchen appliances.
          </p>
        </div>

        <Link
          href="/buying-guides"
          className={`shrink-0 rounded-sm text-sm font-semibold text-[var(--brand)] hover:underline ${focusClass}`}
        >
          View all <span aria-hidden="true">→</span>
        </Link>
      </div>

      {guides.length ? (
        <div className="flex flex-wrap justify-center gap-5 lg:gap-6">
          {guides.map((guide) => {
            const href = `/buying-guides/${encodeURIComponent(guide.slug)}`;

            return (
              <article
                key={guide.id}
                className="
                  flex w-full min-w-0 max-w-[420px]
                  md:w-[calc((100%_-_1.25rem)/2)]
                  lg:w-[calc((100%_-_3rem)/3)]
                "
              >
                <Link
                  href={href}
                  className={`
                    group flex w-full flex-col overflow-hidden
                    rounded-2xl border border-[var(--border)]
                    bg-[var(--surface)] shadow-sm
                    ${focusClass}
                  `}
                >
                  {guide.featured_image && (
                    <div className="relative aspect-[16/9] overflow-hidden bg-[var(--surface)]">
                      <Image
                        src={guide.featured_image}
                        alt={guide.title}
                        fill
                        sizes="
                          (min-width: 1440px) 440px,
                          (min-width: 1024px) 33vw,
                          (min-width: 768px) 50vw,
                          100vw
                        "
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                  )}

                  <div className="flex flex-1 flex-col p-4 sm:p-5">
                    <h3 className="text-lg font-bold leading-snug text-[var(--foreground)] sm:text-xl">
                      {guide.title}
                    </h3>

                    {guide.description && (
                      <p className="mt-2 line-clamp-2 text-sm leading-6 text-[var(--text-secondary)]">
                        {guide.description}
                      </p>
                    )}

                    <span className="mt-auto inline-flex items-center gap-1 pt-2 text-sm font-semibold text-[var(--brand)]">
                      Read More
                      <span
                        aria-hidden="true"
                        className="inline-block transition-transform duration-300 group-hover:translate-x-1.5 group-hover:scale-125"
                      >
                        →
                      </span>
                    </span>
                  </div>
                </Link>
              </article>
            );
          })}
        </div>
      ) : (
        <EmptyState title="No buying guides yet" />
      )}
    </section>
  );
}
