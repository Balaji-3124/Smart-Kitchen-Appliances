// "use client";

// import { useCallback, useEffect, useRef, useState } from "react";
// import Image from "next/image";
// import Link from "next/link";
// import type { Category } from "@/types/api";

// type CategorySectionProps = {
//   categories: Category[];
// };

// export default function CategorySection({
//   categories,
// }: CategorySectionProps) {
//   const trackRef = useRef<HTMLDivElement>(null);
//   const [canMoveLeft, setCanMoveLeft] = useState(false);
//   const [canMoveRight, setCanMoveRight] = useState(false);

//   const activeCategories = categories
//     .filter((category) => category.is_active)
//     .sort((a, b) => a.display_order - b.display_order);

//   const updateButtons = useCallback(() => {
//     const track = trackRef.current;
//     if (!track) return;

//     const maxScroll = track.scrollWidth - track.clientWidth;

//     setCanMoveLeft(track.scrollLeft > 1);
//     setCanMoveRight(track.scrollLeft < maxScroll - 1);
//   }, []);

//   useEffect(() => {
//     const track = trackRef.current;
//     if (!track) return;

//     updateButtons();

//     const observer = new ResizeObserver(updateButtons);
//     observer.observe(track);

//     track.addEventListener("scroll", updateButtons, { passive: true });

//     function handleWheel(event: WheelEvent) {
//       if (!track) return;

//       // Keep native horizontal trackpad scrolling.
//       if (Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
//       if (event.ctrlKey || event.shiftKey || event.deltaY === 0) return;

//       const maxScroll = track.scrollWidth - track.clientWidth;
//       const movingRight = event.deltaY > 0;

//       if (
//         (movingRight && track.scrollLeft >= maxScroll - 1) ||
//         (!movingRight && track.scrollLeft <= 1)
//       ) {
//         return;
//       }

//       const unit =
//         event.deltaMode === 1
//           ? 16
//           : event.deltaMode === 2
//             ? track.clientWidth
//             : 1;

//       event.preventDefault();
//       track.scrollLeft += event.deltaY * unit;
//     }

//     track.addEventListener("wheel", handleWheel, { passive: false });

//     return () => {
//       observer.disconnect();
//       track.removeEventListener("scroll", updateButtons);
//       track.removeEventListener("wheel", handleWheel);
//     };
//   }, [updateButtons, categories]);

//   function move(direction: -1 | 1) {
//     const track = trackRef.current;
//     if (!track) return;

//     const cards = Array.from(track.children) as HTMLElement[];
//     if (!cards.length) return;

//     const firstLeft = cards[0].offsetLeft;
//     const positions = cards.map((card) => card.offsetLeft - firstLeft);
//     const current = track.scrollLeft;
//     const maxScroll = track.scrollWidth - track.clientWidth;

//     const target =
//       direction === 1
//         ? positions.find((position) => position > current + 2) ?? maxScroll
//         : [...positions]
//             .reverse()
//             .find((position) => position < current - 2) ?? 0;

//     track.scrollTo({
//       left: Math.max(0, Math.min(target, maxScroll)),
//       behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
//         ? "auto"
//         : "smooth",
//     });
//   }

//   if (!activeCategories.length) return null;

//   return (
//     <section className="mx-auto w-full max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8">
// <div className="mb-6">
//   <p className="mb-1 text-sm font-semibold text-[#E85629]">
//     Browse by
//   </p>

//   <h2 className="text-2xl font-bold text-[#29241F] sm:text-3xl">
//     Kitchen Categories
//   </h2>
// </div>

//       <div className="relative">
//         <div
//           ref={trackRef}
//           className="relative flex items-stretch gap-3 overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
//         >
//           {activeCategories.map((category) => (
//             <Link
//               key={category.id}
//               href={`/appliances?category=${encodeURIComponent(category.slug)}`}
//               className="group flex min-w-0 shrink-0 basis-[calc((100%_-_24px)/2.5)] sm:basis-[calc((100%_-_36px)/3.5)] lg:basis-[calc((100%_-_72px)/6.5)] flex-col items-center justify-center rounded-2xl px-3 py-5 text-center transition-colors sm:px-4 sm:py-6"
//               style={{
//                 backgroundColor: category.background_color || undefined,
//               }}
//             >
//               <div className="relative aspect-square w-[65%]">
//                 {category.image && (
//                   <Image
//                     src={category.image}
//                     alt={category.name}
//                     fill
//                     sizes="(min-width: 1024px) 10vw, (min-width: 640px) 18vw, 28vw"
//                     className="object-contain transition-transform duration-300 group-hover:scale-105"
//                   />
//                 )}
//               </div>

//               <span className="mt-4 text-sm font-semibold text-[#29241F] sm:text-base">
//                 {category.name}
//               </span>
//             </Link>
//           ))}
//         </div>

//         {canMoveLeft && (
//           <button
//             type="button"
//             aria-label="Previous categories"
//             onClick={() => move(-1)}
//             className="absolute left-0 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[#E85629] bg-white text-[#E85629] shadow-md transition-colors hover:bg-[#E85629] hover:text-white sm:h-10 sm:w-10"
//           >
//             <svg
//               width="20"
//               height="20"
//               viewBox="0 0 24 24"
//               fill="none"
//               stroke="currentColor"
//               strokeWidth="2"
//               aria-hidden="true"
//             >
//               <path d="m15 18-6-6 6-6" />
//             </svg>
//           </button>
//         )}

//         {canMoveRight && (
//           <button
//             type="button"
//             aria-label="Next categories"
//             onClick={() => move(1)}
//             className="absolute right-0 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[#E85629] bg-white text-[#E85629] shadow-md transition-colors hover:bg-[#E85629] hover:text-white sm:h-10 sm:w-10"
//           >
//             <svg
//               width="20"
//               height="20"
//               viewBox="0 0 24 24"
//               fill="none"
//               stroke="currentColor"
//               strokeWidth="2"
//               aria-hidden="true"
//             >
//               <path d="m9 18 6-6-6-6" />
//             </svg>
//           </button>
//         )}
//       </div>
//     </section>
//   );
// }


"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Category } from "@/types/api";

type CategorySectionProps = {
  categories: Category[];
};

export default function CategorySection({
  categories,
}: CategorySectionProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canMoveLeft, setCanMoveLeft] = useState(false);
  const [canMoveRight, setCanMoveRight] = useState(false);

  const activeCategories = useMemo(
    () =>
      categories
        .filter((category) => category.is_active)
        .sort((a, b) => a.display_order - b.display_order),
    [categories],
  );

  const updateButtons = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;

    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);

    setCanMoveLeft(track.scrollLeft > 1);
    setCanMoveRight(track.scrollLeft < maxScroll - 1);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    updateButtons();

    const observer = new ResizeObserver(updateButtons);
    observer.observe(track);

    track.addEventListener("scroll", updateButtons, { passive: true });

    return () => {
      observer.disconnect();
      track.removeEventListener("scroll", updateButtons);
    };
  }, [updateButtons, activeCategories]);

  function move(direction: -1 | 1) {
    const track = trackRef.current;
    if (!track) return;

    const cards = Array.from(track.children) as HTMLElement[];
    if (!cards.length) return;

    const firstLeft = cards[0].offsetLeft;
    const positions = cards.map((card) => card.offsetLeft - firstLeft);
    const current = track.scrollLeft;
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);

    const target =
      direction === 1
        ? positions.find((position) => position > current + 2) ?? maxScroll
        : [...positions]
            .reverse()
            .find((position) => position < current - 2) ?? 0;

    track.scrollTo({
      left: Math.max(0, Math.min(target, maxScroll)),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  }

  if (!activeCategories.length) return null;

  const arrowClass = `
    absolute top-1/2 z-10 flex h-10 w-10 -translate-y-1/2
    items-center justify-center rounded-full
    border border-[var(--brand)] bg-[var(--surface)]
    text-[var(--brand)] shadow-[var(--shadow)]
    transition-colors hover:bg-[var(--brand)] hover:text-white
    focus-visible:outline-2 focus-visible:outline-offset-2
    focus-visible:outline-[var(--brand)]
    motion-reduce:transition-none
  `;

  return (
    <section
      aria-labelledby="kitchen-categories-heading"
      className="mx-auto w-full max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8"
    >
      <div className="mb-5 sm:mb-6">
        <h2
          id="kitchen-categories-heading"
          className="
            text-2xl font-extrabold leading-tight tracking-tight
            text-[var(--foreground)] sm:text-3xl
          "
        >
          <span className="text-[var(--brand)]">Explore</span>{" "}
          Kitchen Categories
        </h2>

        <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
          Find the right appliances for every kitchen task.
        </p>
      </div>

      <div className="relative">
        <div
          id="category-track"
          ref={trackRef}
          role="region"
          aria-label="Kitchen categories"
          tabIndex={0}
          className="
            relative flex items-stretch gap-2 overflow-x-auto
            overscroll-x-contain py-1
            [scrollbar-width:none] [&::-webkit-scrollbar]:hidden
            focus-visible:outline-2 focus-visible:outline-offset-2
            focus-visible:outline-[var(--brand)]
            sm:gap-3
          "
        >
          {activeCategories.map((category) => (
            <Link
              key={category.id}
              href={`/appliances?category=${encodeURIComponent(category.slug)}`}
              style={{
                backgroundColor:
                  category.background_color || "var(--surface-secondary)",
              }}
              className="
                group flex min-w-0 shrink-0 flex-col items-center
                justify-center rounded-2xl border border-[var(--border)]
                px-2 py-4 text-center
                basis-[calc((100%_-_16px)/2.5)]
                sm:basis-[calc((100%_-_36px)/3.5)]
                md:basis-[calc((100%_-_48px)/4.5)]
                lg:basis-[calc((100%_-_72px)/6.5)]
                sm:px-3 sm:py-5
                transition-colors duration-200
                focus-visible:outline-2 focus-visible:outline-offset-[-3px]
                focus-visible:outline-[var(--brand)]
                motion-reduce:transition-none
              "
            >
              <div className="relative aspect-square w-[65%] max-w-28">
                {category.image && (
                  <Image
                    src={category.image}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 112px, (min-width: 768px) 15vw, (min-width: 640px) 18vw, 26vw"
                    className="
                      object-contain p-2 sm:p-3
                      transition-transform duration-300
                      group-hover:scale-105
                      motion-reduce:transform-none motion-reduce:transition-none
                    "
                  />
                )}
              </div>

              <span className="mt-3 text-sm font-semibold leading-snug text-[var(--foreground)] sm:text-base">
                {category.name}
              </span>
            </Link>
          ))}
        </div>

        {canMoveLeft && (
          <button
            type="button"
            aria-label="Previous categories"
            aria-controls="category-track"
            onClick={() => move(-1)}
            className={`${arrowClass} left-0`}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>
        )}

        {canMoveRight && (
          <button
            type="button"
            aria-label="Next categories"
            aria-controls="category-track"
            onClick={() => move(1)}
            className={`${arrowClass} right-0`}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        )}
      </div>
    </section>
  );
}
