import { notFound } from "next/navigation";
import { categoriesApi, productsApi } from "@/lib/api/catalog";
import { ProductGrid } from "@/components/products/ProductCard";
import { EmptyState, PageShell } from "@/components/ui/PageShell";

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [categories, products] = await Promise.all([
    categoriesApi.list(),
    productsApi.list({ category: slug }),
  ]);
  const category = categories.find((item) => item.slug === slug);
  if (!category) notFound();

  return (
    <PageShell title={category.name} intro={category.description}>
      {products.results.length ? (
        <ProductGrid products={products.results} />
      ) : (
        <EmptyState title="No published products in this category" />
      )}
    </PageShell>
  );
}
