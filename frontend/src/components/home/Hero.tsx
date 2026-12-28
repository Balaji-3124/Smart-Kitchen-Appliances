// "use client";

// import Image from "next/image";
// import Link from "next/link";
// import type { ComponentProps } from "react";
// import type { ProductGrid } from "@/components/products/ProductCard";
// import RobotEntry from "@/components/home/RobotEntry";
// import TrendingProducts from "@/components/home/TrendingProducts";

// type HeroProps = {
//   products: ComponentProps<typeof ProductGrid>["products"];
// };

// export default function Hero({ products }: HeroProps) {
//   return (
//     <section className="relative isolate overflow-hidden bg-background pb-8">
//       {/* Background image and theme overlay */}
//       <div
//         aria-hidden="true"
//         className="pointer-events-none absolute inset-0 z-0"
//       >
//         <Image
//           src="/images/kitchen-hero.jpg"
//           alt=""
//           fill
//           priority
//           sizes="100vw"
//           className="object-cover object-center"
//         />

//         <div className="pointer-events-none absolute inset-0 bg-foreground/80" />
//       </div>

//       {/* Hero content */}
//       <div className="pointer-events-none relative z-30 mx-auto w-full max-w-7xl px-5 md:px-12 lg:px-10">
//         <div
//           className="
//             mx-auto max-w-xl pb-18 pt-9 text-center text-background
//             md:mx-0 md:w-[48%] md:max-w-none
//             md:pb-12 md:pt-8 md:text-left
//             lg:max-w-3xl lg:pt-10
//           "
//         >
//           <h1
//             className="
//               text-[clamp(1.9rem,5vw,2.75rem)] font-bold
//               leading-[1.12] tracking-tight
//               md:text-[38px] lg:text-5xl
//             "
//           >
//             Find the Best Kitchen Appliances for Your Home
//           </h1>

//           <p
//             className="
//               mx-auto mt-4 max-w-md text-sm leading-relaxed
//               text-background/90
//               sm:text-base
//               md:mx-0 md:mt-3 md:max-w-lg
//               lg:max-w-xl
//             "
//           >
//             Explore kitchen appliances, compare products, and find the
//             right choice for your home.
//           </p>

//           <div
//             className="
//               mt-6 flex flex-wrap justify-center gap-3
//               md:mt-5 md:justify-start
//             "
//           >
//             <Link
//               href="/appliances"
//               className="
//                 pointer-events-auto rounded-full bg-brand
//                 px-5 py-3 text-sm font-semibold text-white
//                 transition hover:bg-brand-hover md:py-2.5
//               "
//             >
//               Explore Appliances
//             </Link>

//             <button
//               type="button"
//               onClick={() =>
//                 window.dispatchEvent(new Event("ska-open-kiko"))
//               }
//               className="
//                 pointer-events-auto rounded-full
//                 border border-background/70
//                 bg-background/10
//                 px-5 py-3 text-sm font-semibold text-background
//                 transition hover:border-brand hover:bg-brand
//                 hover:text-white md:py-2.5
//               "
//             >
//               Ask KIKO
//             </button>
//           </div>
//         </div>
//       </div>

//       {/* KIKO + Trending Products */}
//       <div className="relative z-10">
//         {/* Mobile: own space | Desktop: overlay */}
//         <div
//           className="
//             pointer-events-none relative z-20 h-44 w-full overflow-visible
//             md:absolute md:inset-x-0 md:bottom-full md:h-56
//           "
//         >
//           <RobotEntry />
//         </div>

//         {products.length > 0 && (
//           <div className="mx-auto w-full max-w-7xl px-4 pb-4">
//             <TrendingProducts products={products} />
//           </div>
//         )}
//       </div>
//     </section>
//   );
// }

"use client";

import Image from "next/image";
import Link from "next/link";
import type { ComponentProps } from "react";
import type { ProductGrid } from "@/components/products/ProductCard";
import RobotEntry from "@/components/home/RobotEntry";
import TrendingProducts from "@/components/home/TrendingProducts";

type HeroProps = {
  products: ComponentProps<typeof ProductGrid>["products"];
};

export default function Hero({ products }: HeroProps) {
  return (
    <section className="relative isolate overflow-hidden bg-background pb-8">
      {/* Background image and theme overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
      >
        <Image
          src="/images/kitchen-hero.jpg"
          alt=""
          fill
          priority
          fetchPriority="high"
          sizes="100vw"
          className="object-cover object-center"
        />

        <div className="pointer-events-none absolute inset-0 bg-foreground/80" />
      </div>

      {/* Hero content */}
      <div className="pointer-events-none relative z-30 mx-auto w-full max-w-7xl px-5 md:px-12 lg:px-10">
        <div
          className="
            mx-auto max-w-xl pb-18 pt-9 text-center text-background
            md:mx-0 md:w-[48%] md:max-w-none
            md:pb-12 md:pt-8 md:text-left
            lg:max-w-3xl lg:pt-10
          "
        >
          <h1
            className="
              text-[clamp(1.9rem,5vw,2.75rem)] font-bold
              leading-[1.12] tracking-tight
              md:text-[38px] lg:text-5xl
            "
          >
            Find the Best Kitchen Appliances for Your Home
          </h1>

          <p
            className="
              mx-auto mt-4 max-w-md text-sm leading-relaxed
              text-background/90
              sm:text-base
              md:mx-0 md:mt-3 md:max-w-lg
              lg:max-w-xl
            "
          >
            Explore mixer grinders, air fryers, microwaves and more.
            Compare kitchen appliances and find the right choice
            for your home.
          </p>

          <div
            className="
              mt-6 flex flex-wrap justify-center gap-3
              md:mt-5 md:justify-start
            "
          >
            <Link
              href="/appliances"
              className="
                pointer-events-auto rounded-full bg-brand
                px-5 py-3 text-sm font-semibold text-white
                transition hover:bg-brand-hover md:py-2.5
                focus-visible:outline-none focus-visible:ring-2
                focus-visible:ring-white focus-visible:ring-offset-2
              "
            >
              Explore Appliances
            </Link>

            <button
              type="button"
              aria-label="Ask KIKO for kitchen appliance help"
              onClick={() =>
                window.dispatchEvent(new Event("ska-open-kiko"))
              }
              className="
                pointer-events-auto rounded-full
                border border-background/70
                bg-background/10
                px-5 py-3 text-sm font-semibold text-background
                transition hover:border-brand hover:bg-brand
                hover:text-white md:py-2.5
                focus-visible:outline-none focus-visible:ring-2
                focus-visible:ring-white focus-visible:ring-offset-2
              "
            >
              Ask KIKO
            </button>
          </div>
        </div>
      </div>

      {/* KIKO + Trending Products */}
      <div className="relative z-10">
        {/* Mobile: own space | Desktop: overlay */}
        <div
          className="
            pointer-events-none relative z-20 h-44 w-full overflow-visible
            md:absolute md:inset-x-0 md:bottom-full md:h-56
          "
        >
          <RobotEntry />
        </div>

        {products.length > 0 && (
          <div className="mx-auto w-full max-w-7xl px-4 pb-4">
            <TrendingProducts products={products} />
          </div>
        )}
      </div>
    </section>
  );
}