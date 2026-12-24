import { productsApi } from "@/lib/api/catalog";
import CompareClient from "@/components/comparison/CompareClient";
import { ErrorState, PageShell } from "@/components/ui/PageShell";

export default async function ComparePage() {
  let products;
  try {
    products = await productsApi.list();
  } catch {
    return <PageShell title="Compare Appliances"><ErrorState /></PageShell>;
  }
  return (
      <PageShell title="Compare Appliances" intro="Select up to three published products. Selections are stored only in this browser.">
        <CompareClient products={products.results} />
      </PageShell>
  );
}
