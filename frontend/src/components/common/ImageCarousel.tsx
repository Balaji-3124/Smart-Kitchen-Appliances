"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

type CarouselImage = {
  image: string | null;
  alt_text?: string | null;
};

type ImageCarouselProps = {
  mainImage: string | null;
  gallery?: CarouselImage[];
  alt: string;
  interval?: number;
  className?: string;
  imageClassName?: string;
  showDots?: boolean;
  autoPlay?: boolean;
};

const SLIDE_MS = 600;

export default function ImageCarousel({
  mainImage,
  gallery = [],
  alt,
  interval = 3000,
  className = "aspect-square",
  imageClassName = "object-contain",
  showDots = true,
  autoPlay = true,
}: ImageCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [slideIndex, setSlideIndex] = useState(0);
  const [animate, setAnimate] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  const movingRef = useRef(false);

  const items: CarouselImage[] = [
    { image: mainImage, alt_text: alt },
    ...gallery,
  ];

  const seen = new Set<string>();

  const images = items.filter((item) => {
    if (!item.image || seen.has(item.image)) return false;

    seen.add(item.image);
    return true;
  });

  const imageCount = images.length;

  // Add a copy of the first image at the end for a seamless loop.
  const slides =
    imageCount > 1 ? [...images, images[0]] : images;

  useEffect(() => {
    const motion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    const update = () => setReducedMotion(motion.matches);

    update();
    motion.addEventListener("change", update);

    return () => motion.removeEventListener("change", update);
  }, []);

  // Reset without animation when the image list changes.
  useEffect(() => {
    movingRef.current = false;
    setAnimate(false);
    setSlideIndex(0);
    setActiveIndex(0);
  }, [mainImage, imageCount]);

  // Restore animation after a silent reset.
  useEffect(() => {
    if (animate) return;

    let secondFrame = 0;

    const firstFrame = window.requestAnimationFrame(() => {
      secondFrame = window.requestAnimationFrame(() => {
        setAnimate(true);
        movingRef.current = false;
      });
    });

    return () => {
      window.cancelAnimationFrame(firstFrame);
      window.cancelAnimationFrame(secondFrame);
    };
  }, [animate, slideIndex]);

  // Move one image to the left at each interval.
  useEffect(() => {
    if (
      !autoPlay ||
      reducedMotion ||
      imageCount < 2 ||
      !animate
    ) {
      return;
    }

    const timer = window.setTimeout(() => {
      if (movingRef.current) return;

      movingRef.current = true;

      setActiveIndex((index) => (index + 1) % imageCount);
      setSlideIndex((index) => index + 1);
    }, interval);

    return () => window.clearTimeout(timer);
  }, [
    autoPlay,
    reducedMotion,
    imageCount,
    interval,
    activeIndex,
    animate,
  ]);

  // At the cloned first image, silently reset to the original.
  const finishSlide = () => {
    if (slideIndex === imageCount) {
      setAnimate(false);
      setSlideIndex(0);
    } else {
      movingRef.current = false;
    }
  };

  const goToImage = (index: number) => {
    if (movingRef.current || index === activeIndex) return;

    if (reducedMotion) {
      setActiveIndex(index);
      setSlideIndex(index);
      return;
    }

    movingRef.current = true;
    setActiveIndex(index);

    // Going to the first dot from the last image also loops forward.
    if (activeIndex === imageCount - 1 && index === 0) {
      setSlideIndex(imageCount);
    } else {
      setSlideIndex(index);
    }
  };

  return (
    <div className="relative w-full">
      <div className={`relative overflow-hidden ${className}`}>
        {imageCount === 0 ? (
          <div className="flex h-full items-center justify-center text-sm text-[var(--text-muted)]">
            No image
          </div>
        ) : (
          <div
            className="absolute inset-0 flex will-change-transform"
            style={{
              transform: `translate3d(-${slideIndex * 100}%, 0, 0)`,
              transition:
                animate && !reducedMotion
                  ? `transform ${SLIDE_MS}ms cubic-bezier(0.22, 1, 0.36, 1)`
                  : "none",
            }}
            onTransitionEnd={(event) => {
              if (
                event.target === event.currentTarget &&
                event.propertyName === "transform"
              ) {
                finishSlide();
              }
            }}
          >
            {slides.map((item, index) => (
              <div
                key={`${item.image}-${index}`}
                aria-hidden={
                  index !== activeIndex &&
                  !(index === imageCount && activeIndex === 0)
                }
                className="pointer-events-none relative h-full w-full shrink-0"
              >
                <Image
                  src={item.image!}
                  alt={item.alt_text || alt}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  className={imageClassName}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {showDots && imageCount > 1 && (
        <div className="mt-2 flex items-center justify-center gap-1">
          {images.map((item, index) => (
            <button
              key={item.image}
              type="button"
              aria-label={`Show image ${index + 1}`}
              aria-current={activeIndex === index ? "true" : undefined}
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                goToImage(index);
              }}
              className="flex h-6 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-[var(--brand)]"
            >
              <span
                className={`h-1.5 rounded-full transition-[width,background-color] duration-300 motion-reduce:transition-none ${
                  activeIndex === index
                    ? "w-5 bg-[var(--brand)]"
                    : "w-1.5 bg-[var(--text-muted)]"
                }`}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}