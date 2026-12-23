
"use client";

import Image from "next/image";
import Link from "next/link";

const categories = [
  {
    name: "Mixer Grinders",
    slug: "mixer-grinders",
    image: "/images/categories/mixer-grinder.jpg",
  },
  {
    name: "Air Fryers",
    slug: "air-fryers",
    image: "/images/categories/air-fryer.jpg",
  },
  {
    name: "Microwave Ovens",
    slug: "microwave-ovens",
    image: "/images/categories/microwave-oven.jpg",
  },
  {
    name: "Coffee Makers",
    slug: "coffee-makers",
    image: "/images/categories/coffee-maker.jpg",
  },
  {
    name: "Electric Kettles",
    slug: "electric-kettles",
    image: "/images/categories/electric-kettle.jpg",
  },
  {
    name: "Induction Cooktops",
    slug: "induction-cooktops",
    image: "/images/categories/induction-cooktop.jpg",
  },
  {
    name: "Kitchen Chimneys",
    slug: "kitchen-chimneys",
    image: "/images/categories/kitchen-chimney.jpg",
  },
  {
    name: "Smart Home Devices",
    slug: "smart-home-devices",
    image: "/images/categories/smart-home-device.jpg",
  },
];

export default function CategorySection() {
  return (
    <section
      id="categories"
      aria-labelledby="categories-heading"
      className="bg-background px-6 py-16 md:px-16 md:py-20"
    >
      <div className="mx-auto max-w-7xl">

        {/* SECTION HEADING */}
        <div className="mb-9 flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold tracking-wider text-brand">
              EXPLORE OUR COLLECTION
            </p>

            <h2
              id="categories-heading"
              className="mt-2 text-2xl font-bold text-foreground sm:text-3xl md:text-4xl"
            >
              Shop by Category
            </h2>

            <p className="mt-2 max-w-lg text-sm leading-6 text-text-secondary sm:text-base">
              Find the right appliances to make your kitchen smarter and easier.
            </p>
          </div>

          <Link
            href="/appliances"
            className="shrink-0 text-sm font-semibold text-brand transition-colors hover:text-brand-hover"
          >
            View All
            <span className="ml-1" aria-hidden="true">→</span>
          </Link>
        </div>

        {/* CATEGORY GRID */}
        <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {categories.map((category) => (
            <Link
              key={category.slug}
              href={`/appliances?category=${category.slug}`}
              className="group overflow-hidden rounded-2xl border border-border bg-surface transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow)]"
            >
              {/* CATEGORY IMAGE */}
              <div className="relative aspect-[4/3] overflow-hidden bg-surface-secondary">
                <Image
                  src={category.image}
                  alt={category.name}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>

              {/* CATEGORY NAME */}
              <div className="flex items-center justify-between gap-2 p-3 sm:p-4">
                <h3 className="text-sm font-semibold text-foreground transition-colors group-hover:text-brand sm:text-base">
                  {category.name}
                </h3>

                <span
                  aria-hidden="true"
                  className="shrink-0 text-lg text-text-muted transition-all duration-300 group-hover:translate-x-1 group-hover:text-brand"
                >
                  →
                </span>
              </div>
            </Link>
          ))}
        </div>

      </div>
    </section>
  );
}
