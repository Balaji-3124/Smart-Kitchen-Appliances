
"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

const appliances = [
  {
    src: "/images/home/air-fryer.png",
    label: "Air Fryer",
    category: "air-fryers",
  },
  {
    src: "/images/home/microwave.png",
    label: "Microwave",
    category: "microwave-ovens",
  },
  {
    src: "/images/home/mixer.png",
    label: "Mixer Grinder",
    category: "mixer-grinders",
  },
];

export default function KikoCTA() {
  const openKiko = () => {
    window.dispatchEvent(new Event("ska-open-kiko"));
  };

  return (
    <section
      aria-labelledby="kiko-heading"
      className="mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-6"
    >
      <div className="relative grid overflow-hidden rounded-3xl border border-[var(--border,#E85629)] bg-[linear-gradient(90deg,var(--background,#FAF7EF),var(--muted,#FEE6C8))] max-[640px]:grid-cols-1 max-[640px]:gap-y-5 max-[767px]:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_minmax(0,0.8fr)] min-[768px]:grid-cols-[minmax(0,42fr)_minmax(0,42fr)_minmax(0,16fr)] min-[768px]:items-center">

        {/* Main content */}
        <div className="relative z-10 p-6 sm:p-8 max-[640px]:col-span-1 min-[768px]:p-[clamp(16px,2.5vw,40px)] max-[767px]:col-span-3">

          <span className="inline-flex items-center gap-2 rounded-full bg-[var(--accent,#FEE6C8)] px-4 py-2 text-sm font-bold text-[var(--primary,#E85629)]">
            <Sparkles
              className="size-4"
              aria-hidden="true"
            />
            KIKO AI
          </span>

          <h2
            id="kiko-heading"
            className="mt-4 text-3xl font-bold leading-tight tracking-tight text-[var(--foreground,#211D27)] min-[768px]:text-[clamp(24px,3vw,42px)]"
          >
            Not sure which appliance fits?
          </h2>

          <p className="mt-4 text-base leading-relaxed text-[var(--muted-foreground,#605B66)] min-[768px]:text-[clamp(14px,1.3vw,17px)]">
            Ask KIKO for help discovering, comparing and choosing
            the best kitchen appliances for your home.
          </p>

          <button
            type="button"
            onClick={openKiko}
            aria-label="Open KIKO AI assistant"
            className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-full bg-[var(--primary,#E85629)] px-6 py-3 font-bold text-white transition-colors hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary,#E85629)] min-[1000px]:px-8 min-[1000px]:py-4"
          >
            Ask KIKO

            <ArrowRight
              className="size-5"
              aria-hidden="true"
            />
          </button>
        </div>

        {/* KIKO image and message */}
        <div className="flex min-w-0 justify-center max-[640px]:col-span-1 max-[640px]:w-full max-[640px]:items-center max-[640px]:px-3 max-[640px]:pb-3 max-[767px]:col-span-2 max-[767px]:items-center max-[767px]:px-3 max-[767px]:pb-4 min-[768px]:justify-end min-[768px]:py-6">

          <div className="relative flex w-full max-w-[340px] items-center max-[640px]:min-h-[280px] max-[640px]:max-w-none max-[640px]:justify-center max-[767px]:max-w-[440px] min-[768px]:w-[52%]">

            {/* Speech bubble */}
            <div className="absolute z-10 rounded-2xl border border-[var(--border,#E85629)] bg-[var(--card,#FFFFFF)] shadow-lg max-[640px]:left-[3%] max-[640px]:right-auto max-[640px]:top-[12%] max-[640px]:w-[clamp(120px,36vw,190px)] max-[640px]:px-[clamp(10px,2.5vw,16px)] max-[640px]:py-3 max-[767px]:right-[45%] max-[767px]:top-[7%] max-[767px]:w-[clamp(95px,24vw,180px)] max-[767px]:px-[clamp(8px,2vw,16px)] max-[767px]:py-3 min-[768px]:right-[85%] min-[768px]:top-[5%] min-[768px]:w-[clamp(110px,17vw,230px)] min-[768px]:px-[clamp(8px,1.2vw,20px)] min-[768px]:py-3">

              <p className="font-semibold text-[var(--primary,#E85629)] max-[767px]:text-[clamp(10px,2vw,14px)] min-[768px]:text-[clamp(10px,1vw,14px)]">
                Hi, I&apos;m KIKO 👋
              </p>

              <p className="mt-1 font-bold leading-snug text-[var(--foreground,#211D27)] max-[767px]:text-[clamp(11px,2.2vw,16px)] min-[768px]:text-[clamp(12px,1.2vw,16px)]">
                Air fryer under ₹5,000 venuma?
              </p>

              <span
                aria-hidden="true"
                className="absolute -right-2 top-[65%] size-4 -translate-y-1/2 rotate-45 border-r border-t border-[var(--border,#E85629)] bg-[var(--card,#FFFFFF)]"
              />
            </div>

            <Image
              src="/images/home/kiko-mascot.png"
              alt="KIKO, the Smart Kitchen Appliances AI assistant"
              width={565}
              height={587}
              sizes="(max-width: 640px) 75vw, (max-width: 768px) 36vw, (max-width: 1280px) 25vw, 340px"
              className="h-auto w-full [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_90%,transparent)] max-[640px]:ml-22 max-[640px]:w-[75%] max-[640px]:max-w-[250px] max-[767px]:ml-auto max-[767px]:w-[52%]"
            />
          </div>
        </div>

        {/* Products */}
        <ul
          aria-label="Kitchen appliances you can explore"
          className="grid min-w-0 grid-cols-1 content-center gap-2 p-3 max-[640px]:hidden min-[768px]:pl-2 min-[1025px]:gap-3 min-[1025px]:pr-[clamp(12px,2vw,28px)]"
        >
          {appliances.map((item, index) => (
            <li
              key={item.src}
              className={
                index === 2
                  ? "hidden min-[1025px]:block"
                  : "min-w-0"
              }
            >
              <Link
                href={`/appliances?category=${encodeURIComponent(item.category)}`}
                aria-label={`Explore ${item.label} appliances`}
                className="group flex w-full cursor-pointer flex-col items-center rounded-2xl border border-[var(--border,#E85629)] bg-[var(--card,#FFFFFF)] p-2 shadow-md transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary,#E85629)] motion-reduce:transform-none motion-reduce:transition-none"
              >
                <Image
                  src={item.src}
                  alt=""
                  width={160}
                  height={160}
                  sizes="(max-width: 768px) 16vw, (max-width: 1024px) 12vw, 140px"
                  className="h-[clamp(36px,6vw,80px)] w-full object-contain transition-transform duration-300 group-hover:scale-110 motion-reduce:transform-none motion-reduce:transition-none"
                />

                <span className="mt-1 text-center text-[clamp(10px,1.2vw,14px)] font-bold text-[var(--foreground,#211D27)]">
                  {item.label}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
