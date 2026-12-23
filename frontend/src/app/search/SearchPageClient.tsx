
"use client";

import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

const categories = [
  "Mixer Grinders",
  "Air Fryers",
  "Microwave Ovens",
  "Coffee Makers",
  "Electric Kettles",
  "Induction Cooktops",
  "Kitchen Chimneys",
  "Cookware",
];

const brands = [
  "Philips",
  "Prestige",
  "Bajaj",
  "Butterfly",
  "Havells",
  "Bosch",
];

const priceRanges = [
  { label: "Under ₹1,000", value: "0-1000" },
  { label: "₹1,000 - ₹5,000", value: "1000-5000" },
  { label: "₹5,000 - ₹10,000", value: "5000-10000" },
  { label: "₹10,000 - ₹20,000", value: "10000-20000" },
  { label: "Above ₹20,000", value: "20000-999999" },
];

function SearchIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </svg>
  );
}

function FilterIcon() {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 7h16M7 12h10m-7 5h4" />
    </svg>
  );
}

function EmptySearchIcon() {
  return (
    <svg
      width="54"
      height="54"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
      <path d="M8 11h6" />
    </svg>
  );
}

export default function SearchPageClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialQuery = searchParams.get("q") || "";

  const [search, setSearch] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedBrand, setSelectedBrand] = useState("");
  const [selectedPrice, setSelectedPrice] = useState("");
  const [sortBy, setSortBy] = useState("relevance");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const query = search.trim();

    if (!query) {
      router.push("/search");
      return;
    }

    router.push(`/search?q=${encodeURIComponent(query)}`);
  }

  function clearFilters() {
    setSelectedCategory("");
    setSelectedBrand("");
    setSelectedPrice("");
    setSortBy("relevance");
  }

  const hasFilters =
    selectedCategory !== "" ||
    selectedBrand !== "" ||
    selectedPrice !== "";

  return (
    <main className="min-h-screen bg-background text-foreground">

      {/* PAGE HEADER */}
      <section className="border-b border-border bg-surface">
        <div className="mx-auto max-w-[1440px] px-5 py-12 lg:px-10 lg:py-16">

          <div className="mb-4 flex items-center gap-2 text-xs font-medium text-text-muted">
            <Link href="/" className="transition-colors hover:text-brand">
              Home
            </Link>
            <span>/</span>
            <span className="text-foreground">Search</span>
          </div>

          <p className="mb-3 text-[11px] font-bold uppercase tracking-[2.5px] text-brand">
            Discover Better Appliances
          </p>

          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
            {initialQuery
              ? `Search results for "${initialQuery}"`
              : "Find Your Perfect Appliance"}
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-text-secondary sm:text-base">
            Explore kitchen appliances, compare features and discover smarter
            choices for your home.
          </p>

          {/* SEARCH BAR */}
          <form
            onSubmit={handleSearch}
            role="search"
            className="mt-8 flex h-14 max-w-[650px] border border-border bg-background transition-colors focus-within:border-brand"
          >
            <input
              type="search"
              name="q"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="What are you looking for?"
              aria-label="Search appliances"
              className="min-w-0 flex-1 bg-transparent px-5 text-sm outline-none placeholder:text-text-muted"
            />

            <button
              type="submit"
              aria-label="Search"
              className="flex w-16 shrink-0 items-center justify-center bg-brand text-white transition-colors hover:bg-foreground"
            >
              <SearchIcon />
            </button>
          </form>

        </div>
      </section>

      {/* SEARCH CONTENT */}
      <section className="mx-auto max-w-[1440px] px-5 py-10 lg:px-10 lg:py-14">

        {/* RESULTS TOOLBAR */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">

          <div>
            <h2 className="text-xl font-bold">
              {initialQuery ? "Search Results" : "Explore Appliances"}
            </h2>

            <p className="mt-1 text-xs text-text-secondary">
              Products will appear here once our catalogue is connected.
            </p>
          </div>

          <div className="flex items-center gap-3">

            <button
              type="button"
              onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
              className="flex items-center gap-2 border border-border bg-surface px-4 py-3 text-xs font-semibold lg:hidden"
              aria-expanded={mobileFiltersOpen}
            >
              <FilterIcon />
              Filters
            </button>

            <label className="flex items-center gap-2 text-xs font-medium text-text-secondary">
              Sort by

              <select
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
                className="border border-border bg-surface px-3 py-3 text-xs font-semibold text-foreground outline-none focus:border-brand"
              >
                <option value="relevance">Relevance</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="rating">Customer Rating</option>
              </select>
            </label>

          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[250px_1fr]">

          {/* FILTER SIDEBAR */}
          <aside
            className={`h-fit border border-border bg-surface p-6 ${
              mobileFiltersOpen ? "block" : "hidden"
            } lg:block`}
          >

            <div className="mb-7 flex items-center justify-between">
              <h3 className="text-base font-bold">Filters</h3>

              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-semibold text-brand transition-colors hover:text-foreground"
              >
                Clear all
              </button>
            </div>

            {/* CATEGORY */}
            <div className="mb-7 border-b border-border pb-7">
              <h4 className="mb-4 text-sm font-bold">Categories</h4>

              <div className="space-y-3">
                {categories.map((category) => (
                  <label
                    key={category}
                    className="flex cursor-pointer items-center gap-3 text-xs text-text-secondary transition-colors hover:text-brand"
                  >
                    <input
                      type="radio"
                      name="category"
                      checked={selectedCategory === category}
                      onChange={() => setSelectedCategory(category)}
                      className="accent-[#E85629]"
                    />
                    {category}
                  </label>
                ))}
              </div>
            </div>

            {/* PRICE */}
            <div className="mb-7 border-b border-border pb-7">
              <h4 className="mb-4 text-sm font-bold">Price Range</h4>

              <div className="space-y-3">
                {priceRanges.map((range) => (
                  <label
                    key={range.value}
                    className="flex cursor-pointer items-center gap-3 text-xs text-text-secondary transition-colors hover:text-brand"
                  >
                    <input
                      type="radio"
                      name="price"
                      checked={selectedPrice === range.value}
                      onChange={() => setSelectedPrice(range.value)}
                      className="accent-[#E85629]"
                    />
                    {range.label}
                  </label>
                ))}
              </div>
            </div>

            {/* BRAND */}
            <div>
              <h4 className="mb-4 text-sm font-bold">Brands</h4>

              <div className="space-y-3">
                {brands.map((brand) => (
                  <label
                    key={brand}
                    className="flex cursor-pointer items-center gap-3 text-xs text-text-secondary transition-colors hover:text-brand"
                  >
                    <input
                      type="radio"
                      name="brand"
                      checked={selectedBrand === brand}
                      onChange={() => setSelectedBrand(brand)}
                      className="accent-[#E85629]"
                    />
                    {brand}
                  </label>
                ))}
              </div>
            </div>

          </aside>

          {/* PRODUCT RESULTS */}
          <div className="min-w-0">

            {hasFilters && (
              <div className="mb-6 flex flex-wrap items-center gap-2">

                <span className="text-xs font-semibold text-text-secondary">
                  Active filters:
                </span>

                {selectedCategory && (
                  <button
                    type="button"
                    onClick={() => setSelectedCategory("")}
                    className="border border-border bg-surface px-3 py-2 text-xs text-foreground hover:border-brand hover:text-brand"
                  >
                    {selectedCategory} ×
                  </button>
                )}

                {selectedBrand && (
                  <button
                    type="button"
                    onClick={() => setSelectedBrand("")}
                    className="border border-border bg-surface px-3 py-2 text-xs text-foreground hover:border-brand hover:text-brand"
                  >
                    {selectedBrand} ×
                  </button>
                )}

                {selectedPrice && (
                  <button
                    type="button"
                    onClick={() => setSelectedPrice("")}
                    className="border border-border bg-surface px-3 py-2 text-xs text-foreground hover:border-brand hover:text-brand"
                  >
                    {priceRanges.find((range) => range.value === selectedPrice)?.label} ×
                  </button>
                )}

              </div>
            )}

            {/* EMPTY STATE */}
            <div className="flex min-h-[430px] flex-col items-center justify-center border border-dashed border-border bg-surface px-6 py-14 text-center">

              <div className="mb-6 flex h-24 w-24 items-center justify-center bg-background text-brand">
                <EmptySearchIcon />
              </div>

              <h3 className="text-xl font-extrabold tracking-tight">
                {initialQuery
                  ? "No products found"
                  : "Your next kitchen upgrade starts here"}
              </h3>

              <p className="mt-3 max-w-md text-sm leading-7 text-text-secondary">
                {initialQuery
                  ? `We couldn't find any products matching "${initialQuery}". Try another search or explore our appliance categories.`
                  : "Our product catalogue is being prepared. Soon you will be able to discover and compare kitchen appliances here."}
              </p>

              {initialQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    router.push("/search");
                  }}
                  className="mt-7 bg-brand px-6 py-3 text-xs font-bold text-white transition-colors hover:bg-foreground"
                >
                  Clear Search
                </button>
              )}

              <Link
                href="/appliances"
                className="mt-4 text-xs font-bold text-brand transition-colors hover:text-foreground"
              >
                Explore All Appliances →
              </Link>

            </div>

            {/* FUTURE PRODUCT GRID */}
            {/*
              Product cards will be rendered here after connecting
              the Django REST API and PostgreSQL product database.
            */}

          </div>
        </div>
      </section>
    </main>
  );
}
