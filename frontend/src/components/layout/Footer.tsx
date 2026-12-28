
"use client";

import Link from "next/link";
import { useEffect, useId, useState, type FormEvent } from "react";
import { categoriesApi } from "@/lib/api/catalog";
import type { Category } from "@/types/api";

const exploreLinks = [
  { label: "Home", href: "/" },
  { label: "All Appliances", href: "/appliances" },
  { label: "Buying Guides", href: "/buying-guides" },
  { label: "Blog", href: "/blog" },
];

const helpLinks = [
  { label: "About Us", href: "/about" },
  { label: "Contact Us", href: "/contact" },
  { label: "FAQs", href: "/faq" },
];

const legalLinks = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms & Conditions", href: "/terms" },
  { label: "Affiliate Disclosure", href: "/affiliate-disclosure" },
];

const socialLinks = [
  { label: "Instagram", href: "https://www.instagram.com/" },
  { label: "Facebook", href: "https://www.facebook.com/" },
  { label: "YouTube", href: "https://www.youtube.com/" },
  { label: "Telegram", href: "https://telegram.org/" },
];

type SubscribeStatus = "idle" | "loading" | "success" | "error";

type FooterSectionProps = {
  title: string;
  links: { label: string; href: string }[];
  isOpen: boolean;
  onToggle: () => void;
  id: string;
};

const linkClass =
  "inline-flex text-sm leading-6 text-[#c4cec8] transition-colors hover:text-[#f5a63e] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f5a63e] motion-reduce:transition-none";

function FooterNavigationSection({
  title,
  links,
  isOpen,
  onToggle,
  id,
}: FooterSectionProps) {
  return (
    <div className="min-w-0 border-b border-[#34463e] pb-5 min-[769px]:border-0 min-[769px]:pb-0">

      {/* Mobile heading button */}
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls={id}
        className="
          flex w-full cursor-pointer items-center gap-2
          text-left text-base font-bold text-[#f5f5f0]
          focus-visible:outline-2
          focus-visible:outline-offset-4
          focus-visible:outline-[#f5a63e]
          min-[769px]:pointer-events-none
          min-[769px]:cursor-default
          min-[769px]:text-[#f5a63e]
        "
      >
        <span
          aria-hidden="true"
          className={`
            text-sm transition-transform duration-200
            min-[769px]:hidden
            ${isOpen ? "rotate-90" : ""}
          `}
        >
          ▶
        </span>

        {title}
      </button>

      {/* Navigation links */}
      <ul
        id={id}
        className={`
          mt-4 space-y-3
          ${isOpen ? "block" : "hidden"}
          min-[769px]:block
        `}
      >
        {links.length > 0 ? (
          links.map(({ label, href }) => (
            <li key={href}>
              <Link href={href} className={linkClass}>
                {label}
              </Link>
            </li>
          ))
        ) : (
          <li className="text-sm text-[#9eaea5]">
            Categories coming soon.
          </li>
        )}

        {title === "Appliances" && (
          <li>
            <Link
              href="/appliances"
              className="
                inline-flex items-center gap-1
                text-sm font-semibold text-[#f5a63e]
                transition-colors hover:text-[#ffc36e]
                focus-visible:outline-2
                focus-visible:outline-offset-4
                focus-visible:outline-[#f5a63e]
              "
            >
              View all <span aria-hidden="true">→</span>
            </Link>
          </li>
        )}
      </ul>
    </div>
  );
}

export default function Footer() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [openSection, setOpenSection] = useState<string | null>(null);

  const [email, setEmail] = useState("");
  const [subscribeStatus, setSubscribeStatus] =
    useState<SubscribeStatus>("idle");

  const emailId = useId();
  const statusId = useId();

  const exploreId = useId();
  const appliancesId = useId();
  const helpId = useId();

  useEffect(() => {
    let active = true;

    async function loadCategories() {
      try {
        const data = await categoriesApi.list();

        if (active) {
          setCategories(data);
        }
      } catch {
        if (active) {
          setCategories([]);
        }
      }
    }

    loadCategories();

    return () => {
      active = false;
    };
  }, []);

  async function handleSubscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (subscribeStatus === "loading") return;

    setSubscribeStatus("loading");

    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
        }),
      });

      if (!response.ok) {
        throw new Error("Subscription failed");
      }

      setEmail("");
      setSubscribeStatus("success");
    } catch {
      setSubscribeStatus("error");
    }
  }

  function toggleSection(section: string) {
    setOpenSection((current) =>
      current === section ? null : section
    );
  }

  const applianceLinks = categories.slice(0, 5).map((category) => ({
    label: category.name,
    href: `/appliances/category/${category.slug}`,
  }));

  return (
    <footer className="bg-[#10211b] text-white">

      <div className="mx-auto w-full max-w-[1440px] px-6 sm:px-8 lg:px-16">

        {/* Main Footer */}
        <div
          className="
            grid grid-cols-1 gap-8 py-12
            min-[769px]:grid-cols-[1.6fr_1fr_1fr_0.8fr]
            min-[769px]:gap-10
            min-[769px]:py-16
          "
        >

          {/* Brand */}
          <div className="min-w-0">

            <Link
              href="/"
              aria-label="Smart Kitchen Appliances home"
              className="
                inline-block rounded-sm
                text-[26px] font-extrabold
                tracking-tight text-[#f5f5f0]
                focus-visible:outline-2
                focus-visible:outline-offset-4
                focus-visible:outline-[#f5a63e]
              "
            >
              SmartKitchen<span className="text-[#f5a63e]">.</span>
            </Link>

            <p className="mt-5 max-w-md text-sm leading-7 text-[#b8c4bd]">
              Making smarter kitchen decisions easier.
              Appliance reviews, practical buying guides
              and tips to build your kitchen.
            </p>

            {/* Social Media */}
            <nav
              aria-label="Social media"
              className="
                mt-6 grid grid-cols-2 gap-3
                min-[769px]:flex min-[769px]:flex-wrap
              "
            >
              {socialLinks.map(({ label, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Visit us on ${label}`}
                  className="
                    flex min-h-[46px] items-center justify-center
                    rounded-full border border-[#405149]
                    px-5 py-2 text-sm font-medium
                    text-[#c4cec8]
                    transition-colors duration-200
                    hover:border-[#f5a63e]
                    hover:bg-[#1b3028]
                    hover:text-[#f5a63e]
                    focus-visible:outline-2
                    focus-visible:outline-offset-4
                    focus-visible:outline-[#f5a63e]
                    motion-reduce:transition-none
                    min-[769px]:min-h-0
                    min-[769px]:py-3
                  "
                >
                  {label}
                </a>
              ))}
            </nav>
          </div>

          {/* Explore */}
          <FooterNavigationSection
            title="Explore"
            links={exploreLinks}
            isOpen={openSection === "explore"}
            onToggle={() => toggleSection("explore")}
            id={exploreId}
          />

          {/* Appliances */}
          <FooterNavigationSection
            title="Appliances"
            links={applianceLinks}
            isOpen={openSection === "appliances"}
            onToggle={() => toggleSection("appliances")}
            id={appliancesId}
          />

          {/* Help */}
          <FooterNavigationSection
            title="Help"
            links={helpLinks}
            isOpen={openSection === "help"}
            onToggle={() => toggleSection("help")}
            id={helpId}
          />
        </div>

        {/* Newsletter */}
        <section
          aria-labelledby="footer-newsletter-heading"
          className="
            rounded-2xl bg-[#1b3028]
            px-6 py-7 sm:px-8 sm:py-8
            min-[769px]:flex
            min-[769px]:items-center
            min-[769px]:justify-between
            min-[769px]:gap-8
            min-[769px]:px-10
          "
        >
          <div className="min-w-0">
            <h2
              id="footer-newsletter-heading"
              className="text-xl font-bold leading-snug text-[#f5f5f0] sm:text-2xl"
            >
              Stay Updated with Kitchen Notes
            </h2>

            <p className="mt-2 text-sm leading-6 text-[#b8c4bd]">
              Get the latest appliance tips and buying guides.
            </p>
          </div>

          <form
            onSubmit={handleSubscribe}
            aria-label="Newsletter subscription"
            aria-busy={subscribeStatus === "loading"}
            className="
              mt-6 flex w-full flex-col gap-3
              min-[769px]:mt-0
              min-[769px]:max-w-[580px]
              min-[769px]:flex-row
            "
          >
            <div className="min-w-0 flex-1">
              <label htmlFor={emailId} className="sr-only">
                Enter email address
              </label>

              <input
                id={emailId}
                name="email"
                type="email"
                required
                maxLength={254}
                autoComplete="email"
                inputMode="email"
                placeholder="Enter email address"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);

                  if (subscribeStatus !== "loading") {
                    setSubscribeStatus("idle");
                  }
                }}
                disabled={subscribeStatus === "loading"}
                aria-describedby={statusId}
                className="
                  min-h-[54px] w-full
                  rounded-xl border border-[#52665c]
                  bg-[#10211b] px-5
                  text-sm text-white outline-none
                  placeholder:text-white/40
                  transition-colors
                  focus:border-[#f5a63e]
                  focus:ring-2 focus:ring-[#f5a63e]/20
                  disabled:cursor-not-allowed
                  disabled:opacity-60
                  motion-reduce:transition-none
                "
              />
            </div>

            <button
              type="submit"
              disabled={subscribeStatus === "loading"}
              className="
                min-h-[54px] shrink-0
                rounded-xl bg-[#f5a63e]
                px-8 text-sm font-bold text-[#17231d]
                transition-colors duration-200
                hover:bg-[#ffb84e]
                focus-visible:outline-2
                focus-visible:outline-offset-4
                focus-visible:outline-[#f5a63e]
                disabled:cursor-wait
                disabled:opacity-60
                motion-reduce:transition-none
                min-[769px]:min-w-[150px]
              "
            >
              {subscribeStatus === "loading"
                ? "Subscribing..."
                : "Subscribe"}
            </button>

            <p
              id={statusId}
              role={subscribeStatus === "error" ? "alert" : "status"}
              aria-live="polite"
              aria-atomic="true"
              className="text-xs text-[#b8c4bd] min-[769px]:sr-only"
            >
              {subscribeStatus === "success" &&
                "Thanks! You are subscribed."}

              {subscribeStatus === "error" &&
                "Could not subscribe. Please try again."}
            </p>
          </form>
        </section>

        {/* Affiliate Disclosure */}
        <div className="py-10 text-center sm:py-12">
          <p className="mx-auto max-w-2xl text-sm leading-7 text-[#b8c4bd]">
            As an Amazon Associate, we earn from qualifying purchases.
          </p>
        </div>

        {/* Bottom Footer */}
        <div
          className="
            flex flex-col items-center gap-5
            border-t border-[#34463e]
            py-7 text-center
            min-[769px]:flex-row
            min-[769px]:justify-between
            min-[769px]:gap-6
            min-[769px]:text-left
          "
        >
          <p className="order-2 text-sm text-[#aebdb4] min-[769px]:order-1">
            © {new Date().getFullYear()} Smart Kitchen Appliances.
            All rights reserved.
          </p>

          <nav
            aria-label="Legal information"
            className="
              order-1 flex flex-wrap
              items-center justify-center
              gap-x-7 gap-y-3
              min-[769px]:order-2
            "
          >
            {legalLinks.map(({ label, href }) => (
              <Link
                key={href}
                href={href}
                className="
                  text-sm text-[#c4cec8]
                  transition-colors
                  hover:text-[#f5a63e]
                  focus-visible:outline-2
                  focus-visible:outline-offset-4
                  focus-visible:outline-[#f5a63e]
                "
              >
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
