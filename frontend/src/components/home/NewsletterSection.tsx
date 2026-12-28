
"use client";

import Image from "next/image";
import { useId, useState, type FormEvent } from "react";
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Gift,
  Mail,
} from "lucide-react";

const perks = [
  { icon: BadgeCheck, label: "Expert Tips" },
  { icon: BookOpen, label: "Buying Guides" },
  { icon: Gift, label: "Latest Updates" },
];

type Status = "idle" | "loading" | "success" | "error";

export default function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");

  const emailId = useId();
  const statusId = useId();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (status === "loading") return;

    setStatus("loading");

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
        }),
      });

      if (!res.ok) {
        throw new Error("Subscribe failed");
      }

      setEmail("");
      setStatus("success");
    } catch {
      setStatus("error");
    }
  }

  return (
    <section
      aria-labelledby="newsletter-heading"
      className="mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8"
    >
      <div
        className="
          grid w-full grid-cols-1 items-center gap-8
          rounded-3xl border border-orange-200
          bg-[#fff6ea] p-6 text-center
          sm:p-8 md:p-10
          min-[769px]:grid-cols-2
          min-[769px]:gap-10
          min-[769px]:text-left
          min-[769px]:p-10
          min-[1100px]:gap-14
          min-[1100px]:p-12
          min-[1025px]:grid-cols-[63%_35%]
min-[1025px]:gap-0
        "
      >

{/* Left: Newsletter information */}
<div
  className="
    flex min-w-0 flex-col items-center text-center
    min-[1025px]:flex-row
    min-[1025px]:items-center
    min-[1025px]:gap-6
    min-[1025px]:text-left
  "
>
  {/* Newsletter image */}
  <Image
    src="/images/home/newsletter-envelope.png"
    alt=""
    width={415}
    height={370}
    sizes="(max-width: 1024px) 160px, 180px"
    className="
      mb-5 h-auto w-full max-w-[160px]
      shrink-0 object-contain
      min-[1025px]:mb-0
      min-[1025px]:max-w-[150px]
      min-[1200px]:max-w-[180px]
    "
  />

  {/* Newsletter content */}
  <div className="flex min-w-0 flex-col items-center min-[1025px]:items-start">
    <h2
      id="newsletter-heading"
      className="
        text-3xl font-bold tracking-tight
        text-[var(--foreground,#211d27)]
        sm:text-[42px]
      "
    >
      Kitchen Notes
    </h2>

    <p
      className="
        mt-3 max-w-xl
        text-base leading-relaxed
        text-[var(--muted-foreground,#605b66)]
        sm:text-[17px]
      "
    >
      Get appliance tips, buying guides and new blog posts
      in your inbox.
    </p>

    {/* Newsletter benefits */}
    <ul
      aria-label="Newsletter benefits"
      className="
        mt-5 flex flex-wrap justify-center
        gap-x-5 gap-y-3
        text-sm font-semibold text-[#c4480a]
        min-[1025px]:justify-start
      "
    >
      {perks.map(({ icon: Icon, label }) => (
        <li
          key={label}
          className="flex items-center gap-1.5"
        >
          <Icon
            className="size-4 shrink-0"
            aria-hidden="true"
          />
          <span>{label}</span>
        </li>
      ))}
    </ul>
  </div>
</div>


        {/* Right: Newsletter subscription form */}
        <form
          onSubmit={handleSubmit}
          aria-label="Newsletter subscription"
          aria-busy={status === "loading"}
          className="
            flex w-full min-w-0 flex-col gap-4
            min-[769px]:max-w-[520px]
            min-[769px]:justify-self-end
          "
        >
          <label
            htmlFor={emailId}
            className="relative block w-full"
          >
            <span className="sr-only">
              Email address
            </span>

            <Mail
              className="
                absolute left-5 top-1/2 size-5
                -translate-y-1/2 text-gray-400
              "
              aria-hidden="true"
            />

            <input
              id={emailId}
              name="email"
              type="email"
              required
              autoComplete="email"
              inputMode="email"
              maxLength={254}
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);

                if (status !== "loading") {
                  setStatus("idle");
                }
              }}
              placeholder="Enter your email address"
              aria-describedby={statusId}
              className="
                w-full rounded-full
                border border-[#e6ddd3]
                bg-white py-4 pl-14 pr-5
                text-[#211d27]
                outline-none
                transition-shadow
                placeholder:text-gray-400
                focus:border-[#f15a0e]
                focus:ring-2 focus:ring-orange-200
                disabled:cursor-not-allowed
                disabled:opacity-70
                motion-reduce:transition-none
              "
              disabled={status === "loading"}
            />
          </label>

          <button
            type="submit"
            disabled={status === "loading"}
            className="
              inline-flex w-full cursor-pointer
              items-center justify-center gap-2
              rounded-full bg-[#f15a0e]
              py-4 font-bold text-white
              transition-colors
              hover:bg-[#d94d08]
              focus-visible:outline-2
              focus-visible:outline-offset-2
              focus-visible:outline-[#f15a0e]
              disabled:cursor-wait
              disabled:opacity-70
              motion-reduce:transition-none
            "
          >
            <span>
              {status === "loading"
                ? "Subscribing..."
                : "Subscribe"}
            </span>

            <ArrowRight
              className="size-5"
              aria-hidden="true"
            />
          </button>

          {/* Form feedback */}
          <p
            id={statusId}
            role={status === "error" ? "alert" : "status"}
            aria-live="polite"
            aria-atomic="true"
            className="
              min-h-5 text-center text-sm
              text-[var(--muted-foreground,#605b66)]
              min-[769px]:text-left
            "
          >
            {status === "success" &&
              "Thanks! You are subscribed."}

            {status === "error" &&
              "Could not subscribe. Please try again."}
          </p>
        </form>
      </div>
    </section>
  );
}
