import Link from "next/link";
import { categoriesApi } from "@/lib/api/catalog";
import type { Category } from "@/types/api";

export default async function Footer() {
  let categories: Category[] = [];
  try {
    categories = await categoriesApi.list();
  } catch {
    categories = [];
  }

  return (
    <footer className="bg-foreground px-5 py-12 text-white sm:px-8">
      <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-4">
        <div>
          <p className="text-xl font-bold">
            Smart <span className="text-brand">Kitchen Appliances</span>
          </p>
          <p className="mt-3 text-sm leading-6 text-white/65">
            Discover, compare and choose kitchen appliances with clear information.
          </p>
        </div>
        <div>
          <h2 className="font-semibold">Appliances</h2>
          <ul className="mt-4 space-y-2 text-sm text-white/65">
            {categories.slice(0, 8).map((category) => (
              <li key={category.id}>
                <Link href={`/appliances/category/${category.slug}`} className="hover:text-brand">
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-semibold">Explore</h2>
          <ul className="mt-4 space-y-2 text-sm text-white/65">
            <li><Link href="/buying-guides" className="hover:text-brand">Buying guides</Link></li>
            <li><Link href="/blog" className="hover:text-brand">Blog</Link></li>
            <li><Link href="/about" className="hover:text-brand">About</Link></li>
            <li><Link href="/contact" className="hover:text-brand">Contact</Link></li>
            <li><Link href="/faq" className="hover:text-brand">FAQ</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="font-semibold">Legal</h2>
          <ul className="mt-4 space-y-2 text-sm text-white/65">
            <li><Link href="/privacy" className="hover:text-brand">Privacy</Link></li>
            <li><Link href="/terms" className="hover:text-brand">Terms</Link></li>
            <li><Link href="/affiliate-disclosure" className="hover:text-brand">Affiliate disclosure</Link></li>
          </ul>
        </div>
      </div>
      <p className="mx-auto mt-10 max-w-7xl border-t border-white/10 pt-6 text-xs text-white/45">
        © {new Date().getFullYear()} Smart Kitchen Appliances. Affiliate links may earn a commission.
      </p>
    </footer>
  );
}
