
import { redirect } from "next/navigation";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const params = await searchParams;
  const query = params.q?.trim();
  redirect(query ? `/appliances?search=${encodeURIComponent(query)}` : "/appliances");
}
