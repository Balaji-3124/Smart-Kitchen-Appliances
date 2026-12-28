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
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { productsApi, categoriesApi } from "@/lib/api/catalog";
import { accountsApi } from "@/lib/api/accounts";
import { logoutLocal } from "@/lib/api/client";
import type { Profile } from "@/types/api";
import KikoDrawer from "@/components/kiko/KikoDrawer";



type Category = {
  name: string;
  slug: string;
};

type Suggestion = {
  name: string;
  slug: string;
};

const focusClass =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2";

const dropdownClass =
  "border border-border bg-surface shadow-[var(--shadow)]";

const accountLinks = [
  { label: "View Profile", href: "/profile" },
  { label: "Edit Profile", href: "/profile?edit=true" },
  { label: "Change Password", href: "/change-password" },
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

function KikoIcon() {
  return (
    <svg
      width="23"
      height="23"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m12 3 2.3 6.7L21 12l-6.7 2.3L12 21l-2.3-6.7L3 12l6.7-2.3L12 3Z" />
      <path d="m19 2 .8 2.2L22 5l-2.2.8L19 8l-.8-2.2L16 5l2.2-.8L19 2Z" />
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

function ProfileIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
    </svg>
  );
}

function ProfileAvatar({ profile }: { profile: Profile }) {
  return (
    <span className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-surface text-brand">
      {profile.profile_picture ? (
        <Image
          src={profile.profile_picture}
          alt="Profile picture"
          fill
          sizes="40px"
          className="object-cover"
        />
      ) : (
        <ProfileIcon />
      )}
    </span>
  );
}

function clearTimer(
  timer: MutableRefObject<ReturnType<typeof setTimeout> | null>
) {
  if (timer.current !== null) {
    clearTimeout(timer.current);
    timer.current = null;
  }
}

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();

  const [categories, setCategories] = useState<Category[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);

  const [search, setSearch] = useState("");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [activeSuggestion, setActiveSuggestion] = useState(-1);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState(false);

  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestionsMounted, setSuggestionsMounted] = useState(false);

  const [showCategories, setShowCategories] = useState(false);
  const [categoriesMounted, setCategoriesMounted] = useState(false);

  const [mobileMenu, setMobileMenu] = useState(false);
  const [mobileMenuMounted, setMobileMenuMounted] = useState(false);

  const [accountOpen, setAccountOpen] = useState(false);
  const [accountMounted, setAccountMounted] = useState(false);

  // Focus search inside the menu only when requested.
  const [focusMenuSearch, setFocusMenuSearch] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const mobileSearchRef = useRef<HTMLDivElement>(null);
  const menuSearchRef = useRef<HTMLDivElement>(null);
  const categoriesRef = useRef<HTMLDivElement>(null);
  const mobileCategoriesRef = useRef<HTMLDivElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);

  const desktopSearchInputRef = useRef<HTMLInputElement>(null);
  const mobileSearchInputRef = useRef<HTMLInputElement>(null);
  const menuSearchInputRef = useRef<HTMLInputElement>(null);
  const categoriesButtonRef = useRef<HTMLButtonElement>(null);
  const mobileCategoriesButtonRef = useRef<HTMLButtonElement>(null);

  const accountButtonRef = useRef<HTMLButtonElement>(null);
  const hamburgerRef = useRef<HTMLButtonElement>(null);
  const logoutDialogRef = useRef<HTMLDialogElement>(null);

  const previousMobileMenu = useRef(false);

  const categoriesTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const suggestionsTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mobileMenuTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const accountTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const mobileMenuFrame1 = useRef<number | null>(null);
  const mobileMenuFrame2 = useRef<number | null>(null);

  const displayName =
    profile?.full_name?.trim() ||
    profile?.email?.split("@")[0] ||
    "My Account";

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  function navClass(href: string) {
    return `flex h-11 shrink-0 items-center transition-colors duration-200 ${focusClass} ${
      isActive(href)
        ? "text-brand"
        : "text-foreground hover:text-brand"
    }`;
  }

  // LOAD CATEGORIES
  useEffect(() => {
    let live = true;

    async function loadCategories() {
      try {
        const response = await categoriesApi.list();

        const items: Category[] = Array.isArray(response)
          ? response
          : (response as unknown as { results: Category[] }).results ?? [];

        if (live) {
          setCategories(
            items
              .filter((item) => item.slug !== "all-appliances")
              .slice(0, 6)
          );
        }
      } catch {
        if (live) setCategories([]);
      }
    }

    void loadCategories();

    return () => {
      live = false;
    };
  }, []);

  // LOAD PROFILE AFTER LOGIN / LOGOUT
  useEffect(() => {
    let live = true;
    let requestId = 0;

    async function loadProfile() {
      const currentRequest = ++requestId;

      if (!localStorage.getItem("ska_access")) {
        if (live) setProfile(null);
        return;
      }

      try {
        const data = await accountsApi.profile();

        if (live && currentRequest === requestId) {
          setProfile(data);
        }
      } catch {
        if (live && currentRequest === requestId) {
          setProfile(null);
        }
      }
    }

    void loadProfile();

    window.addEventListener("ska-auth-changed", loadProfile);
    window.addEventListener("storage", loadProfile);

    return () => {
      live = false;
      window.removeEventListener("ska-auth-changed", loadProfile);
      window.removeEventListener("storage", loadProfile);
    };
  }, []);

  // SEARCH WITH DEBOUNCE
  useEffect(() => {
    const query = search.trim();
    let live = true;

    setSuggestions([]);
    setActiveSuggestion(-1);
    setSearchError(false);

    if (!query) {
      setSearchLoading(false);
      return;
    }

    setSearchLoading(true);

    const timer = setTimeout(async () => {
      try {
        const response = await productsApi.list({ search: query });

        if (live) {
          setSuggestions(
            response.results.slice(0, 6).map((product) => ({
              name: product.name,
              slug: product.slug,
            }))
          );
        }
      } catch {
        if (live) {
          setSuggestions([]);
          setSearchError(true);
        }
      } finally {
        if (live) setSearchLoading(false);
      }
    }, 300);

    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [search]);

  // CLEANUP
  useEffect(() => {
    return () => {
      clearTimer(categoriesTimer);
      clearTimer(suggestionsTimer);
      clearTimer(mobileMenuTimer);
      clearTimer(accountTimer);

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
    if (!mobileMenu && previousMobileMenu.current) {
      if (window.matchMedia("(max-width: 1023px)").matches) {
        hamburgerRef.current?.focus();
      }
    }

    previousMobileMenu.current = mobileMenu;
  }, [mobileMenu]);

  // MOBILE SEARCH ICON: FOCUS THE INPUT INSIDE THE MENU
  useEffect(() => {
    if (!mobileMenu || !focusMenuSearch) return;

    const frame = requestAnimationFrame(() => {
      menuSearchInputRef.current?.focus();
      setFocusMenuSearch(false);
    });

    return () => cancelAnimationFrame(frame);
  }, [mobileMenu, focusMenuSearch]);

  // CLOSE MOBILE MENU WHEN SWITCHING TO DESKTOP
  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");

    function handleDesktop(event: MediaQueryListEvent) {
      if (!event.matches) return;

      if (mobileMenuFrame1.current !== null) {
        cancelAnimationFrame(mobileMenuFrame1.current);
      }

      if (mobileMenuFrame2.current !== null) {
        cancelAnimationFrame(mobileMenuFrame2.current);
      }

      clearTimer(mobileMenuTimer);
      setMobileMenu(false);
      setMobileMenuMounted(false);
      setFocusMenuSearch(false);
      setShowCategories(false);
      setCategoriesMounted(false);
      setShowSuggestions(false);
      setSuggestionsMounted(false);
    }

    media.addEventListener("change", handleDesktop);

    return () => media.removeEventListener("change", handleDesktop);
  }, []);

  // ACCOUNT DROPDOWN
  function closeAccount() {
    if (!accountOpen && !accountMounted) return;

    setAccountOpen(false);
    clearTimer(accountTimer);

    accountTimer.current = setTimeout(() => {
      setAccountMounted(false);
      accountTimer.current = null;
    }, 220);
  }

  function toggleAccount() {
    if (accountOpen) {
      closeAccount();
      return;
    }

    clearTimer(accountTimer);
    setAccountMounted(true);
    setAccountOpen(true);
    closeCategories();
    closeSuggestions();
  }

  // APPLIANCES DROPDOWN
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
    if (showCategories) {
      closeCategories();
    } else {
      clearTimer(categoriesTimer);
      setCategoriesMounted(true);
      setShowCategories(true);
      closeAccount();
    }
  }

  // SEARCH SUGGESTIONS
  function openSuggestions() {
    clearTimer(suggestionsTimer);
    setSuggestionsMounted(true);
    setShowSuggestions(true);
    closeAccount();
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

  // MOBILE / TABLET MENU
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

  function openMobileSearch() {
    closeCategories();
    closeAccount();
    setFocusMenuSearch(true);

    if (!mobileMenu) {
      openMobileMenu();
    }
  }

  function closeMobileMenu() {
    setFocusMenuSearch(false);

    if (!mobileMenuMounted) return;

    if (mobileMenuFrame1.current !== null) {
      cancelAnimationFrame(mobileMenuFrame1.current);
    }

    if (mobileMenuFrame2.current !== null) {
      cancelAnimationFrame(mobileMenuFrame2.current);
    }

    setMobileMenu(false);
    clearTimer(mobileMenuTimer);

    mobileMenuTimer.current = setTimeout(() => {
      setMobileMenuMounted(false);
      mobileMenuTimer.current = null;
    }, 320);
  }

  function closeMenus() {
    closeCategories();
    closeSuggestions();
    closeMobileMenu();
    closeAccount();
  }

  // OUTSIDE CLICK + KEYBOARD SHORTCUTS
  useEffect(() => {
    function handleOutsideClick(event: PointerEvent) {
      const target = event.target as Node;

      if (
        !searchRef.current?.contains(target) &&
        !mobileSearchRef.current?.contains(target) &&
        !menuSearchRef.current?.contains(target)
      ) {
        closeSuggestions();
      }

      if (
        !categoriesRef.current?.contains(target) &&
        !mobileCategoriesRef.current?.contains(target)
      ) {
        closeCategories();
      }

      if (!accountRef.current?.contains(target)) {
        closeAccount();
      }
    }

    function handleKeyboard(event: globalThis.KeyboardEvent) {
      if (event.defaultPrevented || event.isComposing) return;
      if (logoutDialogRef.current?.open) return;

      // Ctrl + K / Cmd + K
      if (
        (event.ctrlKey || event.metaKey) &&
        !event.altKey &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();

        const desktop = window.matchMedia("(min-width: 1024px)").matches;
        const small = window.matchMedia("(max-width: 767px)").matches;

        closeCategories();
        closeAccount();

        if (small) {
          openMobileSearch();
          return;
        }

        closeMobileMenu();

        const input = desktop
          ? desktopSearchInputRef.current
          : mobileSearchInputRef.current;

        input?.focus();
        input?.select();
        openSuggestions();
        return;
      }

      if (event.key !== "Escape") return;

      if (showSuggestions && search.trim()) {
        event.preventDefault();
        closeSuggestions();
        return;
      }

      if (showCategories) {
        event.preventDefault();
        closeCategories();

        if (mobileMenu) {
          mobileCategoriesButtonRef.current?.focus();
        } else {
          categoriesButtonRef.current?.focus();
        }

        return;
      }

      if (accountOpen) {
        event.preventDefault();
        closeAccount();
        accountButtonRef.current?.focus();
        return;
      }

      if (mobileMenu || mobileMenuMounted) {
        event.preventDefault();
        closeMobileMenu();
        return;
      }

      if (showSuggestions) {
        closeSuggestions();
      }
    }

    document.addEventListener("pointerdown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyboard);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyboard);
    };
  }, [
    mobileMenu,
    mobileMenuMounted,
    showCategories,
    categoriesMounted,
    showSuggestions,
    suggestionsMounted,
    accountOpen,
    accountMounted,
    search,
  ]);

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

  function handleSearchKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;

    if (event.key === "Escape" && showSuggestions) {
      event.preventDefault();
      event.stopPropagation();
      closeSuggestions();
      return;
    }

    if (
      !search.trim() ||
      !showSuggestions ||
      suggestions.length === 0
    ) {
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

    if (
      event.key === "Enter" &&
      activeSuggestion >= 0 &&
      suggestions[activeSuggestion]
    ) {
      event.preventDefault();
      selectSuggestion(suggestions[activeSuggestion].name);
    }
  }

  function openKiko() {
    closeMenus();
    window.dispatchEvent(new Event("ska-open-kiko"));
  }

  function handleLogout() {
    closeMenus();
    logoutDialogRef.current?.showModal();
  }

  function confirmLogout() {
    logoutDialogRef.current?.close();

    logoutLocal();
    setProfile(null);

    window.dispatchEvent(new Event("ska-auth-changed"));

    router.push("/login");
    router.refresh();
  }

  // SEARCH DROPDOWN
  function SearchSuggestions({ listId }: { listId: string }) {
    return (
      <>
        {searchLoading ? (
          <div className="px-4 py-6 text-center" role="status">
            <p className="text-[13px] font-medium text-text-secondary">
              Searching...
            </p>
          </div>
        ) : searchError ? (
          <div className="px-4 py-6 text-center" role="status">
            <p className="text-[13px] font-bold text-foreground">
              Search unavailable
            </p>
            <p className="mt-1 text-[11px] text-text-secondary">
              Please try again.
            </p>
          </div>
        ) : suggestions.length > 0 ? (
          <>
            <p className="px-4 pb-2 pt-2 text-[10px] font-bold uppercase tracking-[1.5px] text-text-muted">
              Matching Products
            </p>

            {suggestions.map((product, index) => (
              <button
                key={product.slug}
                id={`${listId}-option-${index}`}
                type="button"
                role="option"
                tabIndex={-1}
                aria-selected={activeSuggestion === index}
                onMouseEnter={() => setActiveSuggestion(index)}
                onClick={() => selectSuggestion(product.name)}
                className={`flex w-full items-center gap-3 px-4 py-3 text-left text-[13px] font-medium transition-all duration-200 ${
                  activeSuggestion === index
                    ? "translate-x-1 bg-background text-brand"
                    : "text-text-secondary hover:translate-x-1 hover:bg-background hover:text-brand"
                }`}
              >
                <span className="text-brand">
                  <SearchIcon />
                </span>
                {product.name}
              </button>
            ))}
          </>
        ) : (
          <div className="px-4 py-6 text-center" role="status">
            <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center bg-background text-brand">
              <SearchIcon />
            </div>

            <p className="text-[13px] font-bold text-foreground">
              No results found
            </p>

            <p className="mt-1 text-[11px] text-text-secondary">
              No matching products for &quot;{search}&quot;.
            </p>
          </div>
        )}

        {!searchLoading && !searchError && (
          <div className="mt-1 border-t border-border px-4 py-3">
            <button
              type="button"
              onClick={() => {
                const query = search.trim();
                if (!query) return;

                closeMenus();
                router.push(`/search?q=${encodeURIComponent(query)}`);
              }}
              className={`cursor-pointer text-[12px] font-bold text-brand transition-colors hover:text-foreground ${focusClass}`}
            >
              Search all results →
            </button>
          </div>
        )}
      </>
    );
  }

  return (
    <>
    <header className="sticky top-0 z-50 border-b border-border bg-background">
      <div className="relative mx-auto max-w-[1440px] max-[299px]:px-2 px-4 sm:px-5 lg:px-5 xl:px-10">
        <div className="flex min-h-[70px] items-center justify-between gap-3 md:min-h-[82px] lg:gap-3 xl:gap-6">
          {/* LOGO */}
          <Link
            href="/"
            onClick={closeMenus}
            aria-label="Smart Kitchen Appliances - Home"
            className={`shrink-0 ${focusClass}`}
          >
<div className="text-[19px] font-extrabold leading-tight tracking-[-0.8px] text-foreground max-[299px]:text-[15px] sm:text-[21px]">
  SMART<span className="text-brand">KITCHEN</span>
</div>

<p className="mt-1 text-[9px] font-semibold uppercase tracking-[2.8px] text-text-secondary max-[299px]:mt-0.5 max-[299px]:text-[7px] max-[299px]:tracking-[2px]">
  Appliances
</p>
          </Link>

          {/* DESKTOP NAVIGATION */}
          <div className="hidden h-11 min-w-0 flex-1 items-center justify-center gap-2 lg:flex xl:gap-7">
            <nav
              aria-label="Main navigation"
              className="flex h-full shrink-0 items-center gap-2 whitespace-nowrap text-[12px] font-semibold tracking-[-0.1px] text-foreground xl:gap-6 xl:text-[13px]"
            >
              <Link
                href="/"
                aria-current={isActive("/") ? "page" : undefined}
                className={navClass("/")}
              >
                Home
              </Link>

              {/* DESKTOP APPLIANCES */}
              <div
                ref={categoriesRef}
                className="relative flex h-11 items-center"
              >
                <button
                  ref={categoriesButtonRef}
                  type="button"
                  onClick={() => {
                    toggleCategories();
                    closeSuggestions();
                  }}
                  className={`flex h-11 items-center gap-1 transition-colors duration-200 xl:gap-2 ${focusClass} ${
                    showCategories || isActive("/appliances")
                      ? "text-brand"
                      : "text-foreground hover:text-brand"
                  }`}
                  aria-expanded={showCategories}
                  aria-controls="appliances-dropdown"
                >
                  Appliances
                  <ChevronIcon open={showCategories} />
                </button>

                {categoriesMounted && (
                  <div
                    id="appliances-dropdown"
                    inert={!showCategories}
                    aria-hidden={!showCategories}
                    className={`absolute left-0 top-full z-50 w-[260px] py-2 ${dropdownClass} ${
                      showCategories ? "header-pop-in" : "header-pop-out"
                    }`}
                  >
                    <Link
                      href="/appliances"
                      onClick={closeMenus}
                      className={`flex items-center justify-between px-5 py-3 text-[13px] font-bold text-foreground transition-all duration-200 hover:translate-x-1 hover:bg-background hover:text-brand ${focusClass}`}
                    >
                      All Appliances <span aria-hidden="true">→</span>
                    </Link>

                    <div className="mx-4 border-t border-border" />

                    {categories.map((category) => (
                      <Link
                        key={category.slug}
                        href={`/appliances/category/${category.slug}`}
                        onClick={closeMenus}
                        className={`block px-5 py-2.5 text-[13px] font-medium transition-all duration-200 hover:translate-x-1 hover:bg-background hover:text-brand ${focusClass} ${
                          pathname === `/appliances/category/${category.slug}`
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
                aria-current={isActive("/buying-guides") ? "page" : undefined}
                className={navClass("/buying-guides")}
              >
                Buying Guides
              </Link>

              <Link
                href="/blog"
                aria-current={isActive("/blog") ? "page" : undefined}
                className={navClass("/blog")}
              >
                Blog
              </Link>

              <Link
                href="/about"
                aria-current={isActive("/about") ? "page" : undefined}
                className={navClass("/about")}
              >
                About
              </Link>
            </nav>

            {/* DESKTOP SEARCH */}
            <div
              ref={searchRef}
              className="relative min-w-0 max-w-[275px] flex-1"
            >
              <form
                onSubmit={handleSearch}
                role="search"
                className="flex h-11 w-full border border-border bg-surface transition-colors focus-within:border-brand"
              >
                <input
                  ref={desktopSearchInputRef}
                  type="text"
                  name="q"
                  role="combobox"
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setActiveSuggestion(-1);
                    setSearchLoading(!!event.target.value.trim());
                    openSuggestions();
                  }}
                  onFocus={() => {
                    openSuggestions();
                    closeCategories();
                  }}
                  onClick={openSuggestions}
                  onKeyDown={handleSearchKeyDown}
                  placeholder="Search appliances..."
                  autoComplete="off"
                  aria-label="Search kitchen appliances"
                  aria-keyshortcuts="Control+K Meta+K"
                  aria-autocomplete="list"
                  aria-controls="desktop-search-suggestions"
                  aria-expanded={showSuggestions && !!search.trim()}
                  aria-activedescendant={
                    showSuggestions && activeSuggestion >= 0
                      ? `desktop-search-suggestions-option-${activeSuggestion}`
                      : undefined
                  }
                  className="min-w-0 flex-1 bg-transparent px-2 text-[13px] font-medium text-foreground outline-none placeholder:font-normal placeholder:text-text-muted xl:px-3"
                />

                {search && (
                  <button
                    type="button"
                    onClick={() => {
                      clearSearch();
                      desktopSearchInputRef.current?.focus();
                    }}
                    aria-label="Clear search"
                    className={`flex w-7 shrink-0 items-center justify-center text-text-muted transition-colors hover:text-brand xl:w-9 ${focusClass}`}
                  >
                    <ClearIcon />
                  </button>
                )}

                <button
                  type="submit"
                  aria-label="Search appliances"
                  className={`flex w-9 shrink-0 items-center justify-center border-l border-brand bg-brand text-surface transition-colors duration-200 hover:bg-foreground xl:w-12 ${focusClass}`}
                >
                  <SearchIcon />
                </button>
              </form>

              {suggestionsMounted && search.trim() && (
                <div
                  id="desktop-search-suggestions"
                  inert={!showSuggestions}
                  aria-hidden={!showSuggestions}
                  className={`absolute left-0 top-full z-50 mt-1 w-full min-w-[220px] py-2 ${dropdownClass} ${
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

          {/* DESKTOP ACCOUNT */}
          <div className="hidden shrink-0 items-center gap-2 lg:flex xl:gap-5">
            <button
              type="button"
              onClick={openKiko}
              className={`whitespace-nowrap text-[13px] font-bold text-brand transition-colors hover:text-brand-hover ${focusClass}`}
            >
              Ask KIKO <span aria-hidden="true">✦</span>
            </button>

            {profile ? (
              <div ref={accountRef} className="relative">
                <button
                  ref={accountButtonRef}
                  type="button"
                  onClick={toggleAccount}
                  aria-label="Open account menu"
                  aria-expanded={accountOpen}
                  aria-controls="desktop-account-dropdown"
                  className={`flex items-center gap-2 text-foreground transition-colors hover:text-brand ${focusClass}`}
                >
                  <ProfileAvatar profile={profile} />

                  <span className="hidden min-w-0 flex-col items-start text-left xl:flex">
                    <span className="max-w-[150px] truncate text-[13px] font-semibold leading-tight">
                      {displayName}
                    </span>
                    <span className="mt-1 max-w-[150px] truncate text-[11px] font-normal leading-tight text-text-secondary">
                      {profile.email}
                    </span>
                  </span>

                  <ChevronIcon open={accountOpen} />
                </button>

                {accountMounted && (
                  <div
                    id="desktop-account-dropdown"
                    inert={!accountOpen}
                    aria-hidden={!accountOpen}
                    className={`absolute right-0 top-full z-50 mt-3 w-[240px] py-2 ${dropdownClass} ${
                      accountOpen ? "header-pop-in" : "header-pop-out"
                    }`}
                  >
                    <div className="border-b border-border px-5 py-3">
                      <p className="text-[10px] font-bold uppercase tracking-[1.5px] text-text-muted">
                        Your Account
                      </p>
                      <p className="mt-1 truncate text-[14px] font-bold text-foreground">
                        {displayName}
                      </p>
                      <p className="mt-1 break-all text-[11px] text-text-secondary">
                        {profile.email}
                      </p>
                    </div>

                    {accountLinks.map((item) => (
                      <Link
                        key={item.label}
                        href={item.href}
                        onClick={closeMenus}
                        className={`block px-5 py-2.5 text-[13px] font-medium text-text-secondary transition-all duration-200 hover:translate-x-1 hover:bg-background hover:text-brand ${focusClass}`}
                      >
                        {item.label}
                      </Link>
                    ))}

                    <div className="mx-4 border-t border-border" />

                    <button
                      type="button"
                      onClick={handleLogout}
                      className={`block w-full px-5 py-3 text-left text-[13px] font-bold text-brand transition-all duration-200 hover:translate-x-1 hover:bg-background hover:text-foreground ${focusClass}`}
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link
                  href="/login"
                  className={`text-[13px] font-semibold text-foreground transition-colors hover:text-brand ${focusClass}`}
                >
                  Login
                </Link>

                <Link
                  href="/register"
                  className={`whitespace-nowrap bg-foreground px-3 py-3 text-[12px] font-bold tracking-wide text-surface transition-colors duration-200 hover:bg-brand xl:px-5 ${focusClass}`}
                >
                  Register
                </Link>
              </>
            )}
          </div>

          {/* TABLET SEARCH: 768px TO 1023px */}
          <div
            ref={mobileSearchRef}
            className="hidden md:static md:block md:min-w-0 md:flex-1 lg:hidden"
          >
            <form
              onSubmit={handleSearch}
              role="search"
              className="flex h-11 w-full border border-border bg-surface transition-colors focus-within:border-brand"
            >
              <input
                ref={mobileSearchInputRef}
                type="text"
                name="q"
                role="combobox"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setActiveSuggestion(-1);
                  setSearchLoading(!!event.target.value.trim());
                  openSuggestions();
                  closeCategories();
                }}
                onFocus={() => {
                  openSuggestions();
                  closeCategories();
                  closeMobileMenu();
                }}
                onClick={openSuggestions}
                onKeyDown={handleSearchKeyDown}
                placeholder="Search appliances..."
                aria-label="Search kitchen appliances"
                aria-keyshortcuts="Control+K Meta+K"
                aria-autocomplete="list"
                aria-controls="mobile-search-suggestions"
                aria-expanded={showSuggestions && !!search.trim()}
                aria-activedescendant={
                  showSuggestions && activeSuggestion >= 0
                    ? `mobile-search-suggestions-option-${activeSuggestion}`
                    : undefined
                }
                autoComplete="off"
                className="min-w-0 flex-1 bg-transparent px-3 text-[13px] font-medium text-foreground outline-none placeholder:font-normal placeholder:text-text-muted"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => {
                    clearSearch();
                    mobileSearchInputRef.current?.focus();
                  }}
                  aria-label="Clear search"
                  className={`flex w-9 shrink-0 items-center justify-center text-text-muted transition-colors hover:text-brand ${focusClass}`}
                >
                  <ClearIcon />
                </button>
              )}

              <button
                type="submit"
                aria-label="Search appliances"
                className={`flex w-11 shrink-0 items-center justify-center border-l border-brand bg-brand text-surface transition-colors duration-200 hover:bg-foreground ${focusClass}`}
              >
                <SearchIcon />
              </button>
            </form>

            {suggestionsMounted && search.trim() && (
              <div
                id="mobile-search-suggestions"
                inert={!showSuggestions}
                aria-hidden={!showSuggestions}
                className={`absolute top-full z-50 mt-1 w-[min(50%,400px)] py-2 ${dropdownClass} ${
                  showSuggestions ? "header-pop-in" : "header-pop-out"
                }`}
                role="listbox"
                aria-label="Search suggestions"
              >
                <SearchSuggestions listId="mobile-search-suggestions" />
              </div>
            )}
          </div>

          {/* TABLET + MOBILE HEADER ACTIONS */}
          <div className="flex shrink-0 items-center gap-2 md:gap-4 lg:hidden">
            {/* MOBILE SEARCH ICON: BELOW 768px */}
            <button
              type="button"
              onClick={openMobileSearch}
              aria-label="Open search"
              aria-expanded={mobileMenu && focusMenuSearch}
              aria-controls="mobile-navigation"
             className={`flex h-10 w-10 items-center justify-center text-foreground transition-colors hover:text-brand max-[299px]:hidden md:hidden ${focusClass}`}
            >
              <SearchIcon />
            </button>

{/* MOBILE KIKO ICON */}
<button
  type="button"
  onClick={openKiko}
  aria-label="Ask KIKO"
  className={`flex h-10 w-10 items-center justify-center text-brand transition-colors hover:text-brand-hover max-[375px]:hidden md:hidden ${focusClass}`}
>
  <KikoIcon />
</button>

            {/* TABLET KIKO: UNCHANGED */}
            <button
              type="button"
              onClick={openKiko}
              className={`hidden whitespace-nowrap text-[13px] font-bold text-brand transition-colors hover:text-brand-hover md:block ${focusClass}`}
            >
              Ask KIKO <span aria-hidden="true">✦</span>
            </button>

            <button
              ref={hamburgerRef}
              type="button"
              onClick={() => {
                if (mobileMenu) closeMobileMenu();
                else openMobileMenu();

                closeCategories();
                closeSuggestions();
                closeAccount();
              }}
        className={`flex h-10 w-10 items-center justify-center text-2xl text-foreground max-[299px]:h-8 max-[299px]:w-8 max-[299px]:text-xl ${focusClass}`}
              aria-label={
                mobileMenu ? "Close navigation menu" : "Open navigation menu"
              }
              aria-expanded={mobileMenu}
              aria-controls="mobile-navigation"
            >
              {mobileMenu ? "✕" : "☰"}
            </button>
          </div>
        </div>

        {/* MOBILE / TABLET MENU */}
        {mobileMenuMounted && (
          <div
            id="mobile-navigation"
            aria-hidden={!mobileMenu}
            inert={!mobileMenu}
            className={`absolute inset-x-0 top-full z-40 max-h-[calc(100dvh-70px)] overflow-y-auto border border-border bg-background px-6 pb-10 pt-6 shadow-[var(--shadow)] transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none md:max-h-[calc(100dvh-82px)] lg:hidden ${
              mobileMenu
                ? "translate-y-0 opacity-100"
                : "pointer-events-none -translate-y-5 opacity-0"
            }`}
          >
            {/* MOBILE SEARCH INSIDE HAMBURGER MENU */}
            <div ref={menuSearchRef} className="relative mb-3 md:hidden">
              <form
                onSubmit={handleSearch}
                role="search"
                className="flex h-11 w-full border border-border bg-surface transition-colors focus-within:border-brand"
              >
                <input
                  ref={menuSearchInputRef}
                  type="text"
                  name="q"
                  role="combobox"
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setActiveSuggestion(-1);
                    setSearchLoading(!!event.target.value.trim());
                    openSuggestions();
                    closeCategories();
                  }}
                  onFocus={() => {
                    openSuggestions();
                    closeCategories();
                  }}
                  onClick={openSuggestions}
                  onKeyDown={handleSearchKeyDown}
                  placeholder="Search appliances..."
                  aria-label="Search kitchen appliances"
                  aria-autocomplete="list"
                  aria-controls="menu-search-suggestions"
                  aria-expanded={showSuggestions && !!search.trim()}
                  aria-activedescendant={
                    showSuggestions && activeSuggestion >= 0
                      ? `menu-search-suggestions-option-${activeSuggestion}`
                      : undefined
                  }
                  autoComplete="off"
                  className="min-w-0 flex-1 bg-transparent px-3 text-[13px] font-medium text-foreground outline-none placeholder:font-normal placeholder:text-text-muted"
                />

                {search && (
                  <button
                    type="button"
                    onClick={() => {
                      clearSearch();
                      menuSearchInputRef.current?.focus();
                    }}
                    aria-label="Clear search"
                    className={`flex w-9 shrink-0 items-center justify-center text-text-muted transition-colors hover:text-brand ${focusClass}`}
                  >
                    <ClearIcon />
                  </button>
                )}

                <button
                  type="submit"
                  aria-label="Search appliances"
                  className={`flex w-11 shrink-0 items-center justify-center border-l border-brand bg-brand text-surface transition-colors duration-200 hover:bg-foreground ${focusClass}`}
                >
                  <SearchIcon />
                </button>
              </form>

              {suggestionsMounted && search.trim() && (
                <div
                  id="menu-search-suggestions"
                  inert={!showSuggestions}
                  aria-hidden={!showSuggestions}
                  className={`relative mt-1 w-full py-2 ${dropdownClass} ${
                    showSuggestions ? "header-pop-in" : "header-pop-out"
                  }`}
                  role="listbox"
                  aria-label="Search suggestions"
                >
                  <SearchSuggestions listId="menu-search-suggestions" />
                </div>
              )}
            </div>

            {/* MOBILE LINKS */}
            <nav aria-label="Mobile navigation" className="flex flex-col">
              <Link
                href="/"
                onClick={closeMenus}
                aria-current={isActive("/") ? "page" : undefined}
                className={`border-b border-border py-4 text-[15px] font-semibold transition-colors hover:bg-surface-secondary hover:text-brand ${focusClass} ${
                  isActive("/") ? "text-brand" : "text-foreground"
                }`}
              >
                Home
              </Link>

              {/* MOBILE APPLIANCES */}
              <div ref={mobileCategoriesRef} className="w-full">
                <button
                  ref={mobileCategoriesButtonRef}
                  type="button"
                  onClick={() => {
                    toggleCategories();
                    closeSuggestions();
                  }}
                  aria-expanded={showCategories}
                  aria-controls="mobile-appliances-dropdown"
                  className={`flex w-full items-center justify-between border-b border-border py-4 text-left text-[15px] font-semibold transition-colors hover:text-brand ${focusClass} ${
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
                    inert={!showCategories}
                    aria-hidden={!showCategories}
                    className={`overflow-hidden bg-surface px-4 transition-all duration-300 ease-in-out motion-reduce:transition-none ${
                      showCategories
                        ? "max-h-[500px] opacity-100"
                        : "max-h-0 opacity-0"
                    }`}
                  >
                    <Link
                      href="/appliances"
                      onClick={closeMenus}
                      className={`block border-b border-border py-3 text-sm font-bold text-brand transition-all hover:translate-x-1 hover:bg-background ${focusClass}`}
                    >
                      All Appliances
                    </Link>

                    {categories.map((category) => (
                      <Link
                        key={category.slug}
                        href={`/appliances/category/${category.slug}`}
                        onClick={closeMenus}
                        className={`block border-b border-border py-3 text-sm font-medium transition-all duration-200 hover:translate-x-1 hover:bg-background hover:pl-3 hover:text-brand last:border-0 ${focusClass} ${
                          pathname === `/appliances/category/${category.slug}`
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

              {[
                { href: "/buying-guides", label: "Buying Guides" },
                { href: "/blog", label: "Blog" },
                { href: "/about", label: "About" },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeMenus}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={`border-b border-border py-4 text-[15px] font-semibold transition-colors hover:bg-surface-secondary hover:text-brand ${focusClass} ${
                    isActive(item.href) ? "text-brand" : "text-foreground"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            {/* MOBILE KIKO - ABOVE YOUR ACCOUNT */}
            <button
              type="button"
              onClick={openKiko}
              className={`mt-8 block w-full bg-brand px-5 py-4 text-left text-sm font-bold text-surface transition-colors hover:bg-foreground ${focusClass}`}
            >
              Ask KIKO ✦
            </button>

            {/* MOBILE ACCOUNT */}
            <div className="mt-8">
              <p className="mb-4 text-[10px] font-bold uppercase tracking-[2px] text-text-muted">
                Your Account
              </p>

              {profile ? (
                <div className="border border-border bg-surface">
                  <div className="flex items-center gap-3 border-b border-border px-4 py-4">
                    <ProfileAvatar profile={profile} />

                    <div className="min-w-0">
                      <p className="break-words text-[15px] font-bold text-foreground">
                        {displayName}
                      </p>
                      <p className="mt-1 break-all text-[11px] text-text-secondary">
                        {profile.email}
                      </p>
                    </div>
                  </div>

                  {accountLinks.map((item) => (
                    <Link
                      key={item.label}
                      href={item.href}
                      onClick={closeMenus}
                      className={`flex items-center justify-between border-b border-border px-4 py-3 text-[13px] font-medium text-text-secondary transition-all duration-200 hover:bg-background hover:text-brand ${focusClass}`}
                    >
                      {item.label}
                      <span aria-hidden="true">→</span>
                    </Link>
                  ))}

                  <button
                    type="button"
                    onClick={handleLogout}
                    className={`block w-full px-4 py-3 text-left text-[13px] font-bold text-brand transition-colors hover:bg-background hover:text-foreground ${focusClass}`}
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <Link
                    href="/login"
                    onClick={closeMenus}
                    className={`border border-foreground px-5 py-3 text-center text-sm font-semibold text-foreground transition-colors hover:border-brand hover:text-brand ${focusClass}`}
                  >
                    Login
                  </Link>

                  <Link
                    href="/login?mode=register"
                    onClick={closeMenus}
                    className={`bg-foreground px-5 py-3 text-center text-sm font-semibold text-surface transition-colors hover:bg-brand ${focusClass}`}
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>

            <p className="mt-10 text-center text-[11px] text-text-muted">
              Discover Smart Products. Choose Better. Live Smarter.
            </p>
          </div>
        )}
      </div>

      {/* LOGOUT CONFIRMATION */}
      <dialog
        ref={logoutDialogRef}
        aria-labelledby="header-logout-title"
        className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-sm rounded-3xl border border-border bg-surface p-6 text-foreground shadow-xl backdrop:bg-black/45"
      >
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand/10 text-brand">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
          </svg>
        </div>

        <h2 id="header-logout-title" className="text-xl font-bold">
          Sign out?
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-text-secondary">
          Are you sure you want to sign out of your account?
        </p>

        <div className="mt-6 flex gap-3">
          <button
            type="button"
            autoFocus
            onClick={() => logoutDialogRef.current?.close()}
            className="flex-1 rounded-xl border border-border px-4 py-3 text-sm font-semibold"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={confirmLogout}
            className="flex-1 rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white"
          >
            Sign Out
          </button>
        </div>
      </dialog>
    </header>
    <KikoDrawer />
    </>
  );
}