
"use client";

import Link from "next/link";
import Image from "next/image";
import RobotEntry from "@/components/RobotEntry";

type HeroProps = {
  onAskKiko: () => void;
};

const trendingProducts = [
  {
    id: 1,
    name: "Mixer Grinder",
    brand: "Philips",
    image: "/images/products/mixer-grinder.png",
    bgColor: "#F5E8DC",
    alt: "Philips mixer grinder",
  },
  {
    id: 2,
    name: "Air Fryer",
    brand: "Prestige",
    image: "/images/products/air-fryer.png",
    bgColor: "#E9EDE5",
    alt: "Prestige air fryer",
  },
  {
    id: 3,
    name: "Coffee Maker",
    brand: "De'Longhi",
    image: "/images/products/coffee-maker.png",
    bgColor: "#F1E8E3",
    alt: "De'Longhi coffee maker",
  },
  {
    id: 4,
    name: "Electric Kettle",
    brand: "Philips",
    image: "/images/products/electric-kettle.png",
    bgColor: "#E8EDF2",
    alt: "Philips electric kettle",
  },
  {
    id: 5,
    name: "Microwave Oven",
    brand: "Samsung",
    image: "/images/products/microwave-oven.png",
    bgColor: "#F2EDE0",
    alt: "Samsung microwave oven",
  },
  {
    id: 6,
    name: "Induction Cooktop",
    brand: "Prestige",
    image: "/images/products/induction-cooktop.png",
    bgColor: "#EDE8F3",
    alt: "Prestige induction cooktop",
  },
];

export default function Hero({ onAskKiko }: HeroProps) {
  return (
    <section className="relative isolate bg-[#f8eee8] pb-8">

      {/* Hero Background */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/images/kitchen-hero.jpg"
          alt="Modern kitchen with smart kitchen appliances"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
      </div>

      {/* Hero Content */}
      <div
        className="
         pointer-events-none
          relative z-[60]
          min-h-[370px]
          px-6 pb-4 pt-[32px]
          sm:min-h-[330px] sm:px-12
          lg:min-h-[330px] lg:pl-[9vw] lg:pr-16
        "
      >
        <div className="w-full lg:w-[70%]">

          <h1
            className="
              mt-5 max-w-[7000px]
              text-3xl font-bold leading-[1.15]
              tracking-tight text-[#29231f]
              sm:text-4xl lg:text-[47px]
            "
          >
            Find the Best Kitchen Appliances
            <span className="block">for Your Home</span>
          </h1>

          <p
            className="
              mt-4 max-w-[650px]
              text-sm leading-7 text-[#514943]
              sm:text-base
            "
          >
            Explore mixer grinders, air fryers, coffee makers and electric kettles.
            <span className="block">
              Compare popular brands and find the right appliances for everyday cooking.
            </span>
          </p>

          {/* Hero Buttons */}
          <div className="mt-6 flex flex-wrap   pointer-events-auto items-center gap-3">

            <Link
              href="/appliances"
              className="
                inline-flex items-center justify-center
                rounded-full bg-[#a96340]
                px-6 py-3 text-sm font-semibold
                text-white transition hover:bg-[#874b30]
              "
            >
              Explore Appliances
              <span className="ml-2">→</span>
            </Link>

            <button
              type="button"
              onClick={onAskKiko}
              className="
                inline-flex items-center justify-center
                rounded-full border border-[#a96340]
                bg-white/80 px-6 py-3
                text-sm font-semibold text-[#874b30]
                transition hover:bg-white
              "
            >
              Ask KIKO
            </button>

          </div>
        </div>
      </div>

      {/* KIKO Robot */}
      <div className="pointer-events-none absolute inset-0 z-[50] overflow-hidden">
        <RobotEntry onChatNow={onAskKiko} />
      </div>

      {/* Trending Products */}
      <div
        id="trending-products"
        aria-labelledby="trending-heading"
        className="
          relative z-50
          mx-4 mb-16
          my-8
          h-[290px]
          rounded-[24px]
          border border-white/90
          bg-white/95
          px-4 py-5
          shadow-[0_8px_30px_rgba(65,40,25,0.12)]
          backdrop-blur-sm
          sm:mx-8 sm:my-4 sm:px-6 sm:py-6
          lg:mx-30 lg:my-4 lg:px-7 lg:py-6
        "
      >

        {/* Trending Header */}
        <div className="mb-3 flex items-end justify-between gap-3">

          <div>
            <p
              className="
                text-xs font-semibold
                uppercase tracking-[2px]
                text-[#a96340]
              "
            >
              What&apos;s Hot
            </p>

            <h2
              id="trending-heading"
              className="
                mt-1 text-xl font-bold
                tracking-tight text-[#29231f]
                sm:text-2xl
              "
            >
              Trending Kitchen Appliances
            </h2>
          </div>

          <Link
            href="/appliances"
            className="
              shrink-0 pb-1
              text-sm font-semibold
              text-[#a96340]
              transition hover:text-[#874b30]
            "
          >
            View All →
          </Link>

        </div>

        {/* Product Cards */}
        <div
          className="
            flex gap-3
            overflow-x-auto pb-2
            scrollbar-hide
            lg:gap-4
          "
        >
          {trendingProducts.map((product) => (
            <Link
              key={product.id}
              href="/appliances/product"
              className="
                group
                relative
                h-[180px] w-[150px]
                flex-none overflow-hidden
                rounded-2xl
                border border-black/[0.04]
                transition duration-300
                hover:-translate-y-1
                hover:shadow-md
                lg:flex-1
              "
              style={{ backgroundColor: product.bgColor }}
            >
              {/* Product Image */}
              <div
                className="
                  relative
                  h-[125px] w-full
                  flex items-center justify-center
                  overflow-hidden
                "
              >
                <Image
                  src={product.image}
                  alt={product.alt}
                  fill
                  sizes="150px"
                  className="
                    object-contain px-6 py-5
                    transition duration-300
                    group-hover:scale-105
                  "
                />
              </div>

              {/* Product Details */}
              <div
                className="
                  flex h-[55px]
                  flex-col items-center justify-center
                  px-2 text-center
                "
              >
                <h3
                  className="
                    w-full truncate
                    text-sm font-semibold
                    text-[#29231f]
                  "
                >
                  {product.name}
                </h3>

                <p
                  className="
                    mt-0.5
                    text-xs font-medium
                    text-[#77675d]
                  "
                >
                  {product.brand}
                </p>
              </div>
            </Link>
          ))}
        </div>

      </div>

    </section>
  );
}
