import Image from "next/image";
import Link from "next/link";
import { productsApi, categoriesApi } from "@/lib/api/catalog";
import { blogsApi, guidesApi } from "@/lib/api/content";
import { ProductGrid } from "@/components/products/ProductCard";
import { BlogCard, GuideCard } from "@/components/content/ContentCard";
import NewsletterForm from "@/components/forms/NewsletterForm";
import { EmptyState } from "@/components/ui/PageShell";
import HomeKeyboard from "@/components/home/HomeKeyboard";
import EditProfileForm from "@/components/accounts/EditProfileForm";
import LogoutConfirm from "@/components/accounts/LogoutConfirm";

const focusClass =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2";

export default async function Home() {
  const [trending, categories, guides, blogs] = await Promise.allSettled([
    productsApi.trending(),
    categoriesApi.list(),
    guidesApi.list({ page: 1 }),
    blogsApi.list({ page: 1 }),
  ]);

  const products =
    trending.status === "fulfilled"
      ? trending.value.results.slice(0, 6)
      : [];

  const categoryItems =
    categories.status === "fulfilled" ? categories.value : [];

  const guideItems =
    guides.status === "fulfilled"
      ? guides.value.results.slice(0, 3)
      : [];

  const blogItems =
    blogs.status === "fulfilled"
      ? blogs.value.results.slice(0, 3)
      : [];

  return (
    <main className="bg-background text-foreground">
      <HomeKeyboard />

      {/* HERO */}
      <section className="relative overflow-hidden bg-surface-secondary">
        <div className="absolute inset-0">
          <Image
            src="/images/kitchen-hero.jpg"
            alt="Modern kitchen with smart appliances"
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-surface/55"
          />
        </div>

        <div className="relative mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-12">
          <div className="max-w-2xl">
            <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
              Find the Best Kitchen Appliances for Your Home
            </h1>

            <p className="mt-5 max-w-xl text-base leading-7 text-text-secondary sm:text-lg">
              Discover useful appliances, compare real specifications and
              choose products that fit your cooking style and budget.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                id="home-browse"
                href="/appliances"
                aria-keyshortcuts="Alt+1"
                title="Browse Appliances (Alt + 1)"
                className={`rounded-full bg-brand px-6 py-3 font-semibold text-surface transition hover:bg-brand-hover ${focusClass}`}
              >
                Browse Appliances
              </Link>

              <Link
                id="home-kiko"
                href="/kiko"
                aria-keyshortcuts="Alt+2"
                title="Ask KIKO (Alt + 2)"
                className={`rounded-full border border-brand bg-surface/80 px-6 py-3 font-semibold text-brand transition hover:bg-surface hover:text-brand-hover ${focusClass}`}
              >
                Ask KIKO
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* TRENDING PRODUCTS */}
      <section
        id="home-trending"
        tabIndex={-1}
        aria-labelledby="trending-heading"
        aria-keyshortcuts="Alt+3"
        className={`px-5 py-16 sm:px-8 lg:px-12 ${focusClass}`}
      >
        <div className="mx-auto max-w-7xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">
            What&apos;s Hot
          </p>

          <h2
            id="trending-heading"
            className="mt-2 text-3xl font-bold"
          >
            Trending Kitchen Appliances
          </h2>

          {products.length ? (
            <div className="mt-8">
              <ProductGrid products={products} />
            </div>
          ) : (
            <div className="mt-8">
              <EmptyState title="No trending products yet" />
            </div>
          )}

          <Link
            href="/appliances"
            className={`mt-6 inline-block font-semibold text-brand hover:text-brand-hover ${focusClass}`}
          >
            View all appliances →
          </Link>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="bg-surface-secondary px-5 py-16 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-3xl font-bold">
            Shop by Appliance Category
          </h2>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categoryItems.map((category) => (
              <Link
                key={category.id}
                href={`/appliances/category/${category.slug}`}
                className={`rounded-2xl border border-border bg-surface p-5 transition hover:-translate-y-1 hover:shadow-[var(--shadow)] ${focusClass}`}
              >
                <h3 className="font-semibold">{category.name}</h3>
                <p className="mt-2 line-clamp-2 text-sm text-text-secondary">
                  {category.description}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* BUYING GUIDES */}
      <section className="px-5 py-16 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-3xl font-bold">Latest Buying Guides</h2>

          {guideItems.length ? (
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {guideItems.map((guide) => (
                <GuideCard key={guide.id} guide={guide} />
              ))}
            </div>
          ) : (
            <div className="mt-8">
              <EmptyState title="No buying guides yet" />
            </div>
          )}

          <Link
            href="/buying-guides"
            className={`mt-6 inline-block font-semibold text-brand hover:text-brand-hover ${focusClass}`}
          >
            View all guides →
          </Link>
        </div>
      </section>

      {/* BLOG */}
      <section className="bg-surface-secondary px-5 py-16 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-3xl font-bold">From the Blog</h2>

          {blogItems.length ? (
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {blogItems.map((post) => (
                <BlogCard key={post.id} post={post} />
              ))}
            </div>
          ) : (
            <div className="mt-8">
              <EmptyState title="No blog posts yet" />
            </div>
          )}

          <Link
            href="/blog"
            className={`mt-6 inline-block font-semibold text-brand hover:text-brand-hover ${focusClass}`}
          >
            View all posts →
          </Link>
        </div>
      </section>

      {/* KIKO AND NEWSLETTER */}
      <section className="px-5 py-16 sm:px-8 lg:px-12">
        <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-2">
          <div className="rounded-3xl bg-foreground p-8 text-surface">
            <p className="text-sm font-semibold uppercase tracking-wider text-brand">
              KIKO AI
            </p>

            <h2 className="mt-3 text-3xl font-bold">
              Not sure which appliance fits?
            </h2>

            <p className="mt-4 leading-7 text-surface/70">
              Ask KIKO for help discovering and comparing appliances.
            </p>

            <Link
              href="/kiko"
              className={`mt-6 inline-block rounded-full bg-brand px-6 py-3 font-semibold text-surface transition hover:bg-brand-hover ${focusClass}`}
            >
              Ask KIKO
            </Link>
          </div>

          <NewsletterForm />
        </div>
      </section>
    </main>
  );
}