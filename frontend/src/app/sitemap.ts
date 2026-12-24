import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/config";
import { productsApi, categoriesApi } from "@/lib/api/catalog";
import { blogsApi, guidesApi } from "@/lib/api/content";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = ["", "/appliances", "/compare", "/buying-guides", "/blog", "/about", "/contact", "/faq", "/kiko"];
  const entries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${SITE_URL}${route}`,
    changeFrequency: route === "" ? "daily" : "weekly",
    priority: route === "" ? 1 : 0.7,
  }));

  const [products, categories, blogs, guides] = await Promise.allSettled([
    productsApi.list(),
    categoriesApi.list(),
    blogsApi.list(),
    guidesApi.list(),
  ]);
  if (products.status === "fulfilled") {
    entries.push(...products.value.results.map((item) => ({ url: `${SITE_URL}/appliances/${item.slug}`, changeFrequency: "weekly" as const, priority: 0.8 })));
  }
  if (categories.status === "fulfilled") {
    entries.push(...categories.value.map((item) => ({ url: `${SITE_URL}/appliances/category/${item.slug}`, changeFrequency: "weekly" as const, priority: 0.7 })));
  }
  if (blogs.status === "fulfilled") {
    entries.push(...blogs.value.results.map((item) => ({ url: `${SITE_URL}/blog/${item.slug}`, changeFrequency: "monthly" as const, priority: 0.6 })));
  }
  if (guides.status === "fulfilled") {
    entries.push(...guides.value.results.map((item) => ({ url: `${SITE_URL}/buying-guides/${item.slug}`, changeFrequency: "monthly" as const, priority: 0.6 })));
  }
  return entries;
}
