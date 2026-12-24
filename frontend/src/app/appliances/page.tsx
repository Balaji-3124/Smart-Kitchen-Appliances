import Link from "next/link";
import { productsApi, categoriesApi, brandsApi } from "@/lib/api/catalog";
import { ProductGrid } from "@/components/products/ProductCard";
import { EmptyState, ErrorState, PageShell } from "@/components/ui/PageShell";

type SearchParams = Record<string, string | string[] | undefined>;

export default async function AppliancesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const get = (key: string) => {
    const value = params[key];
    return Array.isArray(value) ? value[0] : value;
  };
  const page = Number(get("page") ?? "1");
  const category = get("category");
  const brand = get("brand");
  const search = get("search");
  const ordering = get("ordering");
  const priceMin = get("price_min");
  const priceMax = get("price_max");

  let products;
  let categories;
  let brands;
  try {
    [products, categories, brands] = await Promise.all([
      productsApi.list({
        page,
        category,
        brand,
        search,
        ordering,
        price_min: priceMin ? Number(priceMin) : undefined,
        price_max: priceMax ? Number(priceMax) : undefined,
      }),
      categoriesApi.list(),
      brandsApi.list(),
    ]);
  } catch {
    return <PageShell title="Shop Kitchen Appliances"><ErrorState message="The appliance list is temporarily unavailable." /></PageShell>;
  }

  const query = (key: string, value?: string) => {
      const next = new URLSearchParams();
      Object.entries({ category, brand, search, ordering, price_min: priceMin, price_max: priceMax }).forEach(([k, v]) => {
        if (v && k !== key) next.set(k, v);
      });
      if (value) next.set(key, value);
      return `/appliances?${next.toString()}`;
  };

  return (
      <PageShell title="Shop Kitchen Appliances" intro="Browse published appliances with server-side filters and pagination.">
        <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
          <aside className="rounded-2xl border border-border bg-surface p-5">
            <h2 className="font-semibold">Filters</h2>
            <form action="/appliances" className="mt-5 space-y-4">
              <label className="block text-sm font-semibold">Search<input name="search" defaultValue={search} className="mt-2 w-full rounded-xl border border-border px-3 py-2" /></label>
              <label className="block text-sm font-semibold">Category<select name="category" defaultValue={category} className="mt-2 w-full rounded-xl border border-border px-3 py-2"><option value="">All</option>{categories.map((item) => <option key={item.id} value={item.slug}>{item.name}</option>)}</select></label>
              <label className="block text-sm font-semibold">Brand<select name="brand" defaultValue={brand} className="mt-2 w-full rounded-xl border border-border px-3 py-2"><option value="">All</option>{brands.map((item) => <option key={item.id} value={item.slug}>{item.name}</option>)}</select></label>
              <label className="block text-sm font-semibold">Minimum price<input name="price_min" type="number" defaultValue={priceMin} className="mt-2 w-full rounded-xl border border-border px-3 py-2" /></label>
              <label className="block text-sm font-semibold">Maximum price<input name="price_max" type="number" defaultValue={priceMax} className="mt-2 w-full rounded-xl border border-border px-3 py-2" /></label>
              <button className="w-full rounded-xl bg-brand px-4 py-2 font-semibold text-white">Apply filters</button>
            </form>
            {(category || brand || search || priceMin || priceMax) && <Link href="/appliances" className="mt-4 inline-block text-sm font-semibold text-brand">Clear filters</Link>}
          </aside>
          <div>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-text-secondary">{products.count} products</p>
              <form action="/appliances" className="flex gap-2">
                {category && <input type="hidden" name="category" value={category} />}
                {brand && <input type="hidden" name="brand" value={brand} />}
                {search && <input type="hidden" name="search" value={search} />}
                <select name="ordering" defaultValue={ordering} className="rounded-xl border border-border bg-surface px-3 py-2">
                  <option value="">Newest</option>
                  <option value="price">Price: low to high</option>
                  <option value="-price">Price: high to low</option>
                  <option value="name">Name</option>
                </select>
                <button className="rounded-xl border border-border px-4 py-2">Sort</button>
              </form>
            </div>
            {products.results.length ? <ProductGrid products={products.results} /> : <EmptyState title="No appliances found" />}
            <nav aria-label="Pagination" className="mt-8 flex gap-3">
              {page > 1 && <Link href={query("page", String(page - 1))} className="rounded-xl border border-border px-4 py-2">Previous</Link>}
              {products.next && <Link href={query("page", String(page + 1))} className="rounded-xl bg-brand px-4 py-2 text-white">Next</Link>}
            </nav>
          </div>
        </div>
      </PageShell>
  );
}
