import { productsApi, categoriesApi } from "@/lib/api/catalog";
import { blogsApi, guidesApi } from "@/lib/api/content";
import HomeKeyboard from "@/components/home/HomeKeyboard";
import Hero from "@/components/home/Hero";
import CategorySection from "@/components/home/CategorySection";
import FeaturedProducts from "@/components/home/FeaturedProducts";
import BuyingGuides from "@/components/home/BuyingGuides";
import CompareAppliances from "@/components/home/CompareAppliances";
import LatestBlogs from "@/components/home/LatestBlogs";
import KikoCTA from "@/components/home/KikoCTA";
import NewsletterSection from "@/components/home/NewsletterSection";

export default async function Home() {
  const [trending, categories, featured, guides, blogs] =
    await Promise.allSettled([
      productsApi.trending(),
      categoriesApi.list(),
      productsApi.featured(),
      guidesApi.list({ page: 1 }),
      blogsApi.list({ page: 1 }),
    ]);

  const trendingProducts =
    trending.status === "fulfilled"
      ? trending.value.results.slice(0, 6)
      : [];

  const categoryItems =
    categories.status === "fulfilled" ? categories.value : [];

  const featuredProducts =
    featured.status === "fulfilled"
      ? featured.value.results.slice(0, 6)
      : [];

  const guideItems =
    guides.status === "fulfilled"
      ? guides.value.results.slice(0, 3)
      : [];

  const blogItems =
    blogs.status === "fulfilled"
      ? blogs.value.results.slice(0, 3)
      : [];

  return (
    <main className="min-w-0 overflow-x-clip bg-background text-foreground">
      <HomeKeyboard />

      <Hero products={trendingProducts} />

      <CategorySection categories={categoryItems} />

      <FeaturedProducts products={featuredProducts} />

      <BuyingGuides guides={guideItems} />

      <CompareAppliances categories={categoryItems} />

      <LatestBlogs blogs={blogItems} />

      <KikoCTA />

      <NewsletterSection />
    </main>
  );
}