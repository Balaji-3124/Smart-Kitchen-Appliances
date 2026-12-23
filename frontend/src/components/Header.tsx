
"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type MutableRefObject,
} from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

type HeaderProps = {
  onAskKiko?: () => void;
};

const categories = [
  { name: "Mixer Grinders", slug: "mixer-grinders" },
  { name: "Air Fryers", slug: "air-fryers" },
  { name: "Microwave Ovens", slug: "microwave-ovens" },
  { name: "Coffee Makers", slug: "coffee-makers" },
  { name: "Electric Kettles", slug: "electric-kettles" },
  { name: "Induction Cooktops", slug: "induction-cooktops" },
  { name: "Kitchen Chimneys", slug: "kitchen-chimneys" },
  { name: "Cookware", slug: "cookware" },
];

function SearchIcon() {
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
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </svg>
  );
}

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`transition-transform duration-200 ${
        open ? "rotate-180" : ""
      }`}
      aria-hidden="true"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function ClearIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="m18 6-12 12M6 6l12 12" />
    </svg>
  );
}

export default function Header({ onAskKiko }: HeaderProps) {
  const router = useRouter();
  const pathname = usePathname();

  const [search, setSearch] = useState("");
  const [activeSuggestion, setActiveSuggestion] = useState(-1);

  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestionsMounted, setSuggestionsMounted] = useState(false);

  const [showCategories, setShowCategories] = useState(false);
  const [categoriesMounted, setCategoriesMounted] = useState(false);

  const [mobileMenu, setMobileMenu] = useState(false);
  const [mobileMenuMounted, setMobileMenuMounted] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const mobileSearchRef = useRef<HTMLDivElement>(null);
  const categoriesRef = useRef<HTMLDivElement>(null);
  const mobileCategoriesRef = useRef<HTMLDivElement>(null);

  const mobileSearchInputRef = useRef<HTMLInputElement>(null);
  const hamburgerRef = useRef<HTMLButtonElement>(null);
  const previousMobileMenu = useRef(false);

  const categoriesTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const suggestionsTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mobileMenuTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const mobileMenuFrame1 = useRef<number | null>(null);
  const mobileMenuFrame2 = useRef<number | null>(null);

  const suggestions = categories.filter((category) =>
    category.name.toLowerCase().includes(search.trim().toLowerCase())
  );

  function clearTimer(
    timer: MutableRefObject<ReturnType<typeof setTimeout> | null>
  ) {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
  }

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  function navClass(href: string) {
    return `flex h-11 items-center transition-colors duration-200 ${
      isActive(href)
        ? "text-brand"
        : "text-foreground hover:text-brand"
    }`;
  }

  // CLEANUP
  useEffect(() => {
    return () => {
      clearTimer(categoriesTimer);
      clearTimer(suggestionsTimer);
      clearTimer(mobileMenuTimer);

      if (mobileMenuFrame1.current !== null) {
        cancelAnimationFrame(mobileMenuFrame1.current);
      }

      if (mobileMenuFrame2.current !== null) {
        cancelAnimationFrame(mobileMenuFrame2.current);
      }
    };
  }, []);

  // MOBILE MENU FOCUS
  useEffect(() => {
    if (mobileMenu && !previousMobileMenu.current) {
      mobileSearchInputRef.current?.focus();
    }

    if (!mobileMenu && previousMobileMenu.current) {
      hamburgerRef.current?.focus();
    }

    previousMobileMenu.current = mobileMenu;
  }, [mobileMenu]);

  // APPLIANCES DROPDOWN
  function openCategories() {
    clearTimer(categoriesTimer);
    setCategoriesMounted(true);
    setShowCategories(true);
  }

  function closeCategories() {
    if (!showCategories && !categoriesMounted) return;

    setShowCategories(false);
    clearTimer(categoriesTimer);

    categoriesTimer.current = setTimeout(() => {
      setCategoriesMounted(false);
      categoriesTimer.current = null;
    }, 320);
  }

  function toggleCategories() {
    if (showCategories) closeCategories();
    else openCategories();
  }

  // SEARCH SUGGESTIONS
  function openSuggestions() {
    clearTimer(suggestionsTimer);
    setSuggestionsMounted(true);
    setShowSuggestions(true);
  }

  function closeSuggestions() {
    if (!showSuggestions && !suggestionsMounted) return;

    setShowSuggestions(false);
    setActiveSuggestion(-1);
    clearTimer(suggestionsTimer);

    suggestionsTimer.current = setTimeout(() => {
      setSuggestionsMounted(false);
      suggestionsTimer.current = null;
    }, 220);
  }

  // MOBILE MENU
  function openMobileMenu() {
    clearTimer(mobileMenuTimer);

    if (mobileMenuFrame1.current !== null) {
      cancelAnimationFrame(mobileMenuFrame1.current);
    }

    if (mobileMenuFrame2.current !== null) {
      cancelAnimationFrame(mobileMenuFrame2.current);
    }

    setMobileMenuMounted(true);

    mobileMenuFrame1.current = requestAnimationFrame(() => {
      mobileMenuFrame2.current = requestAnimationFrame(() => {
        setMobileMenu(true);
      });
    });
  }

  function closeMobileMenu() {
    if (!mobileMenuMounted) return;

    setMobileMenu(false);
    clearTimer(mobileMenuTimer);

    mobileMenuTimer.current = setTimeout(() => {
      setMobileMenuMounted(false);
      mobileMenuTimer.current = null;
    }, 320);
  }

  function toggleMobileMenu() {
    if (mobileMenu) closeMobileMenu();
    else openMobileMenu();
  }

  function closeMenus() {
    closeCategories();
    closeSuggestions();
    closeMobileMenu();
  }

  // OUTSIDE CLICK + ESCAPE
  useEffect(() => {
    function handleOutsideClick(event: PointerEvent) {
      const target = event.target as Node;

      const insideSearch =
        searchRef.current?.contains(target) ||
        mobileSearchRef.current?.contains(target);

      if (!insideSearch) closeSuggestions();

      const insideCategories =
        categoriesRef.current?.contains(target) ||
        mobileCategoriesRef.current?.contains(target);

      if (!insideCategories) closeCategories();
    }

    function handleEscape(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") {
        closeMenus();
      }
    }

    document.addEventListener("pointerdown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [
    mobileMenu,
    mobileMenuMounted,
    showCategories,
    categoriesMounted,
    showSuggestions,
    suggestionsMounted,
  ]);

  // SEARCH
  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const query = search.trim();
    if (!query) return;

    closeMenus();
    router.push(`/search?q=${encodeURIComponent(query)}`);
  }

  function selectSuggestion(name: string) {
    setSearch(name);
    closeMenus();
    router.push(`/search?q=${encodeURIComponent(name)}`);
  }

  function clearSearch() {
    setSearch("");
    setActiveSuggestion(-1);
    closeSuggestions();
  }

  // KEYBOARD SEARCH NAVIGATION
  function handleSearchKeyDown(
    event: KeyboardEvent<HTMLInputElement>
  ) {
    if (!search.trim() || !showSuggestions || suggestions.length === 0) {
      if (event.key === "Escape") closeSuggestions();
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveSuggestion((current) =>
        current < suggestions.length - 1 ? current + 1 : 0
      );
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveSuggestion((current) =>
        current > 0 ? current - 1 : suggestions.length - 1
      );
    }

    if (event.key === "Enter" && activeSuggestion >= 0) {
      event.preventDefault();
      selectSuggestion(suggestions[activeSuggestion].name);
    }

    if (event.key === "Escape") {
      closeSuggestions();
    }
  }

  // SHARED SUGGESTION CONTENT
  function SearchSuggestions({ listId }: { listId: string }) {
    return (
      <>
        {suggestions.length > 0 ? (
          <>
            <p className="px-4 pb-2 pt-2 text-[10px] font-bold uppercase tracking-[1.5px] text-text-muted">
              Matching Categories
            </p>

            {suggestions.map((category, index) => (
              <button
                key={category.slug}
                id={`${listId}-option-${index}`}
                type="button"
                role="option"
                aria-selected={activeSuggestion === index}
                onMouseEnter={() => setActiveSuggestion(index)}
                onClick={() => selectSuggestion(category.name)}
                className={`flex w-full items-center gap-3 px-4 py-3 text-left text-[13px] font-medium transition-all duration-200 ${
                  activeSuggestion === index
                    ? "translate-x-1 bg-background text-brand"
                    : "text-text-secondary hover:translate-x-1 hover:bg-background hover:text-brand"
                }`}
              >
                <span className="text-brand">
                  <SearchIcon />
                </span>
                {category.name}
              </button>
            ))}
          </>
        ) : (
          <div className="px-4 py-6 text-center">
            <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center bg-background text-brand">
              <SearchIcon />
            </div>

            <p className="text-[13px] font-bold text-foreground">
              No results found
            </p>

            <p className="mt-1 text-[11px] text-text-secondary">
              No matching categories for "{search}".
            </p>
          </div>
        )}

        <div className="mt-1 border-t border-border px-4 py-3">
          <button
            type="button"
            onClick={() => {
              const query = search.trim();
              if (!query) return;

              closeMenus();
              router.push(`/search?q=${encodeURIComponent(query)}`);
            }}
            className="cursor-pointer text-[12px] font-bold text-brand transition-colors hover:text-foreground"
          >
            Search all results →
          </button>
        </div>
      </>
    );
  }

  return (
    <header className="sticky top-0 z-50 border-b border-foreground/10 bg-background">
      <div className="mx-auto flex min-h-[82px] max-w-[1440px] items-center justify-between gap-6 px-5 lg:px-10">

        {/* LOGO */}
        <Link
          href="/"
          onClick={closeMenus}
          aria-label="Smart Kitchen Appliances - Home"
          className="shrink-0"
        >
          <div className="text-[19px] font-extrabold leading-tight tracking-[-0.8px] text-foreground sm:text-[21px]">
            SMART<span className="text-brand">KITCHEN</span>
          </div>

          <p className="mt-1 text-[9px] font-semibold uppercase tracking-[2.8px] text-text-secondary">
            Appliances
          </p>
        </Link>

        {/* DESKTOP NAVIGATION + SEARCH */}
        <div className="hidden h-11 flex-1 items-center justify-center gap-7 lg:flex">
          <nav
            aria-label="Main navigation"
            className="flex h-full items-center gap-6 whitespace-nowrap text-[13px] font-semibold tracking-[-0.1px] text-foreground"
          >
            <Link href="/" aria-current={isActive("/") ? "page" : undefined} className={navClass("/")}>
              Home
            </Link>

            {/* DESKTOP APPLIANCES */}
            <div ref={categoriesRef} className="relative flex h-11 items-center">
              <button
                type="button"
                onClick={() => {
                  toggleCategories();
                  closeSuggestions();
                }}
                className={`flex h-11 items-center gap-2 transition-colors duration-200 ${
                  showCategories || isActive("/appliances")
                    ? "text-brand"
                    : "text-foreground hover:text-brand"
                }`}
                aria-expanded={showCategories}
                aria-haspopup="true"
                aria-controls="appliances-dropdown"
              >
                Appliances
                <ChevronIcon open={showCategories} />
              </button>

              {categoriesMounted && (
                <div
                  id="appliances-dropdown"
                  className={`absolute left-0 top-full z-50 w-[260px] border border-border bg-surface py-2 shadow-[0_12px_35px_rgba(0,0,0,0.12)] ${
                    showCategories ? "header-pop-in" : "header-pop-out"
                  }`}
                >
                  <Link
                    href="/appliances"
                    onClick={closeMenus}
                    className="flex items-center justify-between px-5 py-3 text-[13px] font-bold text-foreground transition-all duration-200 hover:translate-x-1 hover:bg-background hover:text-brand"
                  >
                    All Appliances <span aria-hidden="true">→</span>
                  </Link>

                  <div className="mx-4 border-t border-border" />

                  {categories.map((category) => (
                    <Link
                      key={category.slug}
                      href={`/appliances/${category.slug}`}
                      onClick={closeMenus}
                      className={`block px-5 py-2.5 text-[13px] font-medium transition-all duration-200 hover:translate-x-1 hover:bg-background hover:text-brand ${
                        pathname === `/appliances/${category.slug}`
                          ? "text-brand"
                          : "text-text-secondary"
                      }`}
                    >
                      {category.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link href="/buying-guides" aria-current={isActive("/buying-guides") ? "page" : undefined} className={navClass("/buying-guides")}>
              Buying Guides
            </Link>

            <Link href="/blog" aria-current={isActive("/blog") ? "page" : undefined} className={navClass("/blog")}>
              Blog
            </Link>

            <Link href="/about" aria-current={isActive("/about") ? "page" : undefined} className={navClass("/about")}>
              About
            </Link>
          </nav>

          {/* DESKTOP SEARCH */}
          <div ref={searchRef} className="relative w-full max-w-[275px]">
            <form
              onSubmit={handleSearch}
              role="search"
              className="flex h-11 w-full border border-foreground/15 bg-surface transition-colors focus-within:border-brand"
            >
              <input
                type="text"
                name="q"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setActiveSuggestion(-1);
                  openSuggestions();
                }}
                onFocus={() => {
                  openSuggestions();
                  closeCategories();
                }}
                onKeyDown={handleSearchKeyDown}
                placeholder="Search appliances..."
                autoComplete="off"
                aria-label="Search kitchen appliances"
                aria-autocomplete="list"
                aria-controls="desktop-search-suggestions"
                aria-expanded={showSuggestions && !!search.trim()}
                aria-activedescendant={
                  activeSuggestion >= 0
                    ? `desktop-search-suggestions-option-${activeSuggestion}`
                    : undefined
                }
                className="min-w-0 flex-1 bg-transparent px-3 text-[13px] font-medium text-foreground outline-none placeholder:font-normal placeholder:text-text-muted"
              />

              {search && (
                <button
                  type="button"
                  onClick={clearSearch}
                  aria-label="Clear search"
                  className="flex w-9 shrink-0 cursor-pointer items-center justify-center text-text-muted transition-colors hover:text-brand"
                >
                  <ClearIcon />
                </button>
              )}

              <button
                type="submit"
                aria-label="Search appliances"
                className="flex w-12 shrink-0 items-center justify-center border-l border-brand bg-brand text-white transition-colors duration-200 hover:bg-foreground"
              >
                <SearchIcon />
              </button>
            </form>

            {suggestionsMounted && search.trim() && (
              <div
                id="desktop-search-suggestions"
                className={`absolute left-0 top-full z-50 mt-1 w-full border border-border bg-surface py-2 shadow-[0_12px_35px_rgba(0,0,0,0.12)] ${
                  showSuggestions ? "header-pop-in" : "header-pop-out"
                }`}
                role="listbox"
                aria-label="Search suggestions"
              >
                <SearchSuggestions listId="desktop-search-suggestions" />
              </div>
            )}
          </div>
        </div>

        {/* ACCOUNT */}
        <div className="hidden shrink-0 items-center gap-5 lg:flex">
          <button
            type="button"
            onClick={onAskKiko}
            className="whitespace-nowrap text-[13px] font-bold text-brand transition-colors hover:text-foreground"
          >
            Ask KIKO <span aria-hidden="true">✦</span>
          </button>

          <Link
            href="/login"
            className="text-[13px] font-semibold text-foreground transition-colors hover:text-brand"
          >
            Login
          </Link>

          <Link
            href="/register"
            className="whitespace-nowrap bg-foreground px-5 py-3 text-[12px] font-bold tracking-wide text-white transition-colors duration-200 hover:bg-brand"
          >
            Register
          </Link>
        </div>

        {/* MOBILE HAMBURGER */}
        <button
          ref={hamburgerRef}
          type="button"
          onClick={() => {
            toggleMobileMenu();
            closeCategories();
            closeSuggestions();
          }}
          className="flex h-10 w-10 cursor-pointer items-center justify-center text-2xl text-foreground lg:hidden"
          aria-label={mobileMenu ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileMenu}
          aria-controls="mobile-navigation"
        >
          {mobileMenu ? "✕" : "☰"}
        </button>
      </div>

      {/* MOBILE MENU */}
      {mobileMenuMounted && (
        <div
          id="mobile-navigation"
          aria-hidden={!mobileMenu}
          inert={!mobileMenu}
          className={`fixed inset-x-0 bottom-0 top-[82px] z-40 overflow-y-auto border-t border-border bg-background px-6 pb-10 pt-6 shadow-lg transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none lg:hidden ${
            mobileMenu
              ? "translate-y-0 opacity-100"
              : "pointer-events-none -translate-y-5 opacity-0"
          }`}
        >
          {/* MOBILE SEARCH */}
          <div ref={mobileSearchRef} className="relative mb-8">
            <form
              onSubmit={handleSearch}
              role="search"
              className="flex h-12 border border-foreground/15 bg-surface"
            >
              <input
                ref={mobileSearchInputRef}
                type="text"
                name="q"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setActiveSuggestion(-1);
                  openSuggestions();
                  closeCategories();
                }}
                onFocus={() => {
                  openSuggestions();
                  closeCategories();
                }}
                onKeyDown={handleSearchKeyDown}
                placeholder="Search appliances..."
                aria-label="Search kitchen appliances"
                aria-autocomplete="list"
                aria-controls="mobile-search-suggestions"
                aria-expanded={showSuggestions && !!search.trim()}
                aria-activedescendant={
                  activeSuggestion >= 0
                    ? `mobile-search-suggestions-option-${activeSuggestion}`
                    : undefined
                }
                autoComplete="off"
                className="min-w-0 flex-1 bg-transparent px-4 text-sm text-foreground outline-none placeholder:text-text-muted"
              />

              {search && (
                <button
                  type="button"
                  onClick={clearSearch}
                  aria-label="Clear search"
                  className="flex w-10 shrink-0 cursor-pointer items-center justify-center text-text-muted transition-colors hover:text-brand"
                >
                  <ClearIcon />
                </button>
              )}

              <button
                type="submit"
                aria-label="Search appliances"
                className="flex w-12 shrink-0 items-center justify-center bg-brand text-white transition-colors hover:bg-foreground"
              >
                <SearchIcon />
              </button>
            </form>

            {suggestionsMounted && search.trim() && (
              <div
                id="mobile-search-suggestions"
                className={`absolute left-0 right-0 top-full z-50 mt-1 border border-border bg-surface py-2 shadow-xl ${
                  showSuggestions ? "header-pop-in" : "header-pop-out"
                }`}
                role="listbox"
                aria-label="Mobile search suggestions"
              >
                <SearchSuggestions listId="mobile-search-suggestions" />
              </div>
            )}
          </div>

          {/* MOBILE LINKS */}
          <nav aria-label="Mobile navigation" className="flex flex-col">
            <Link
              href="/"
              onClick={closeMenus}
              aria-current={isActive("/") ? "page" : undefined}
              className={`border-b border-border py-4 text-[15px] font-semibold transition-colors hover:bg-surface-secondary hover:text-brand ${
                isActive("/") ? "text-brand" : "text-foreground"
              }`}
            >
              Home
            </Link>

            {/* MOBILE APPLIANCES */}
            <div ref={mobileCategoriesRef} className="w-full">
              <button
                type="button"
                onClick={() => {
                  toggleCategories();
                  closeSuggestions();
                }}
                aria-expanded={showCategories}
                aria-controls="mobile-appliances-dropdown"
                className={`flex w-full cursor-pointer items-center justify-between border-b border-border py-4 text-left text-[15px] font-semibold transition-colors hover:text-brand ${
                  showCategories || isActive("/appliances")
                    ? "text-brand"
                    : "text-foreground"
                }`}
              >
                Appliances
                <ChevronIcon open={showCategories} />
              </button>

              {categoriesMounted && (
                <div
                  id="mobile-appliances-dropdown"
                  className={`overflow-hidden bg-surface px-4 transition-all duration-300 ease-in-out ${
                    showCategories
                      ? "max-h-[500px] opacity-100"
                      : "max-h-0 opacity-0"
                  }`}
                >
                  <Link
                    href="/appliances"
                    onClick={closeMenus}
                    className="block border-b border-border py-3 text-sm font-bold text-brand transition-all hover:translate-x-1 hover:bg-background"
                  >
                    All Appliances
                  </Link>

                  {categories.map((category) => (
                    <Link
                      key={category.slug}
                      href={`/appliances/${category.slug}`}
                      onClick={closeMenus}
                      className={`block border-b border-border py-3 text-sm font-medium transition-all duration-200 hover:translate-x-1 hover:bg-background hover:pl-3 hover:text-brand last:border-0 ${
                        pathname === `/appliances/${category.slug}`
                          ? "text-brand"
                          : "text-text-secondary"
                      }`}
                    >
                      {category.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link
              href="/buying-guides"
              onClick={closeMenus}
              aria-current={isActive("/buying-guides") ? "page" : undefined}
              className={`border-b border-border py-4 text-[15px] font-semibold transition-colors hover:bg-surface-secondary hover:text-brand ${
                isActive("/buying-guides") ? "text-brand" : "text-foreground"
              }`}
            >
              Buying Guides
            </Link>

            <Link
              href="/blog"
              onClick={closeMenus}
              aria-current={isActive("/blog") ? "page" : undefined}
              className={`border-b border-border py-4 text-[15px] font-semibold transition-colors hover:bg-surface-secondary hover:text-brand ${
                isActive("/blog") ? "text-brand" : "text-foreground"
              }`}
            >
              Blog
            </Link>

            <Link
              href="/about"
              onClick={closeMenus}
              aria-current={isActive("/about") ? "page" : undefined}
              className={`border-b border-border py-4 text-[15px] font-semibold transition-colors hover:bg-surface-secondary hover:text-brand ${
                isActive("/about") ? "text-brand" : "text-foreground"
              }`}
            >
              About
            </Link>
          </nav>

          {/* ACCOUNT */}
          <div className="mt-8">
            <p className="mb-4 text-[10px] font-bold uppercase tracking-[2px] text-text-muted">
              Your Account
            </p>

            <button
              type="button"
              onClick={() => {
                closeMenus();
                onAskKiko?.();
              }}
              className="mb-4 block w-full cursor-pointer bg-brand px-5 py-4 text-left text-sm font-bold text-white transition-colors hover:bg-foreground"
            >
              Ask KIKO ✦
            </button>

            <div className="grid grid-cols-2 gap-3">
              <Link
                href="/login"
                onClick={closeMenus}
                className="border border-foreground px-5 py-3 text-center text-sm font-semibold text-foreground transition-colors hover:border-brand hover:text-brand"
              >
                Login
              </Link>

              <Link
                href="/register"
                onClick={closeMenus}
                className="bg-foreground px-5 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-brand"
              >
                Register
              </Link>
            </div>
          </div>

          <p className="mt-10 text-center text-[11px] text-text-muted">
            Discover Smart Products. Choose Better. Live Smarter.
          </p>
        </div>
      )}
    </header>
  );
}
