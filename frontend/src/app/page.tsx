
"use client";

import { useEffect, useState } from "react";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import CategorySection from "@/components/CategorySection";

const budgets = [
  "Under ₹2,000",
  "Under ₹5,000",
  "Under ₹10,000",
  "Above ₹10,000",
];

const quickPrompts = [
  "Find appliances under ₹5,000",
  "Best appliances for a small family",
  "Recommend products for my kitchen",
];

export default function Home() {
  const [chatOpen, setChatOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [chatMounted, setChatMounted] = useState(false);
  const [chatVisible, setChatVisible] = useState(false);

  // KIKO CHAT OPEN / CLOSE ANIMATION
  useEffect(() => {
    let frame1: number | undefined;
    let frame2: number | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;

    if (chatOpen) {
      setChatMounted(true);
      setChatVisible(false);

      frame1 = requestAnimationFrame(() => {
        frame2 = requestAnimationFrame(() => {
          setChatVisible(true);
        });
      });
    } else if (chatMounted) {
      setChatVisible(false);

      timer = setTimeout(() => {
        setChatMounted(false);
      }, 500);
    }

    return () => {
      if (frame1 !== undefined) cancelAnimationFrame(frame1);
      if (frame2 !== undefined) cancelAnimationFrame(frame2);
      if (timer !== undefined) clearTimeout(timer);
    };
  }, [chatOpen]);

  // CLOSE KIKO WITH ESCAPE KEY
  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setChatOpen(false);
      }
    }

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  function openKiko() {
    setChatOpen(true);
  }

  function sendMessage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!message.trim()) return;

    alert("KIKO AI backend will be connected in the next development stage!");

    setMessage("");
  }

  return (
    <main className="min-h-screen bg-background text-foreground">

      {/* HEADER */}
      <Header onAskKiko={openKiko} />

      {/* HERO + KIKO */}
      <Hero onAskKiko={openKiko} />

      {/* CATEGORY SECTION */}
      <CategorySection />

      {/* BUDGET */}
      <section
        aria-labelledby="budget-heading"
        className="px-6 py-16 md:px-16"
      >
        <div className="mx-auto max-w-7xl">
          <h2
            id="budget-heading"
            className="mb-8 text-3xl font-bold text-foreground"
          >
            Shop by Budget
          </h2>

          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {budgets.map((budget) => (
              <a
                key={budget}
                href={`/search?budget=${encodeURIComponent(budget)}`}
                className="rounded-2xl bg-foreground p-7 text-white transition duration-300 hover:-translate-y-1 hover:bg-brand"
              >
                <p className="text-lg font-semibold">{budget}</p>

                <p className="mt-3 text-sm text-white/70">
                  Find your match →
                </p>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer
        id="about"
        className="mt-16 bg-foreground px-6 py-12 text-white md:px-16"
      >
        <div className="mx-auto max-w-7xl">
          <h2 className="text-2xl font-bold">
            Smart<span className="text-brand">Kitchen.</span>
          </h2>

          <p className="mt-3 max-w-md text-sm leading-7 text-white/60">
            Discover smart products. Choose better. Live smarter.
          </p>

          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-white/60">
            <a href="/about" className="transition hover:text-brand">
              About
            </a>

            <a href="/contact" className="transition hover:text-brand">
              Contact
            </a>

            <a href="/privacy-policy" className="transition hover:text-brand">
              Privacy Policy
            </a>

            <a href="/terms" className="transition hover:text-brand">
              Terms
            </a>

            <a
              href="/affiliate-disclosure"
              className="transition hover:text-brand"
            >
              Affiliate Disclosure
            </a>
          </div>

          <div className="mt-8 border-t border-white/10 pt-6 text-xs text-white/40">
            © 2026 Smart Kitchen Appliances. Affiliate disclosure applies.
          </div>
        </div>
      </footer>

      {/* KIKO CHAT PANEL */}
      {chatMounted && (
        <div
          className={`fixed inset-0 z-[60] flex justify-end bg-black/30 transition-opacity duration-500 ease-in-out ${
            chatVisible ? "opacity-100" : "opacity-0"
          }`}
          onClick={() => setChatOpen(false)}
          aria-hidden={!chatVisible}
        >
          {/* RIGHT SIDE CHAT BOX */}
          <div
            role="dialog"
            aria-modal="true"
            aria-label="KIKO AI shopping assistant"
            onClick={(event) => event.stopPropagation()}
            className={`flex h-full w-full flex-col bg-surface shadow-2xl transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:w-[420px] ${
              chatVisible ? "translate-x-0" : "translate-x-full"
            }`}
          >
            {/* CHAT HEADER */}
            <div className="flex items-center justify-between bg-foreground p-5 text-white">
              <div>
                <h3 className="font-bold">KIKO AI</h3>
                <p className="text-xs text-green-400">● Online</p>
              </div>

              <button
                type="button"
                onClick={() => setChatOpen(false)}
                className="cursor-pointer text-2xl transition hover:text-brand"
                aria-label="Close chat"
              >
                ×
              </button>
            </div>

            {/* CHAT BODY */}
            <div className="flex-1 space-y-5 overflow-y-auto p-5">
              <div className="max-w-[85%] rounded-2xl rounded-tl-none bg-surface-secondary p-4 text-sm leading-6 text-foreground">
                Hello! 👋 I'm KIKO, your smart shopping assistant.
                I can help you discover, compare and choose the perfect appliances.
              </div>

              <p className="text-xs font-semibold text-text-secondary">
                QUICK PROMPTS
              </p>

              {quickPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => setMessage(prompt)}
                  className="block w-full rounded-xl border border-border p-3 text-left text-sm text-foreground transition hover:border-brand hover:bg-background"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* CHAT INPUT */}
            <form
              onSubmit={sendMessage}
              className="flex gap-2 border-t border-border bg-surface p-4"
            >
              <input
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Ask KIKO anything..."
                aria-label="Message KIKO"
                className="min-w-0 flex-1 rounded-full bg-background px-4 py-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-brand/20"
              />

              <button
                type="submit"
                disabled={!message.trim()}
                aria-label="Send message"
                className="rounded-full bg-brand px-5 text-white transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-50"
              >
                ↑
              </button>
            </form>
          </div>
        </div>
      )}

    </main>
  );
}
