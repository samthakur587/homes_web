"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import type { Picture } from "@/content/site";
import { gsap, registerGsap, ScrollTrigger, SplitText, useGSAP } from "@/lib/animations/gsap";
import { cx } from "@/lib/utils";

export type EditorialSlide = {
  id: string;
  label: string;
  headline: string;
  italicWord?: string;
  caption: string;
  image: Picture;
  imageAlt: string;
  fit?: "cover" | "contain";
  action?: { label: string; href: string };
};

export type EditorialSlidesProps = {
  id: string;
  sectionIndex: string;
  sectionLabel: string;
  slides: readonly EditorialSlide[];
};

function renderHeadline(headline: string, italicWord?: string) {
  if (!italicWord) return headline;
  const idx = headline.toLowerCase().indexOf(italicWord.toLowerCase());
  if (idx === -1) return headline;
  const before = headline.slice(0, idx);
  const match = headline.slice(idx, idx + italicWord.length);
  const after = headline.slice(idx + italicWord.length);
  return (
    <>
      {before}
      <span className="serif font-normal text-cocoa">{match}</span>
      {after}
    </>
  );
}

export function EditorialSlides({
  id,
  sectionIndex,
  sectionLabel,
  slides,
}: EditorialSlidesProps) {
  const rootRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useGSAP(
    () => {
      const root = rootRef.current;
      const pinEl = pinRef.current;
      if (!root || !pinEl || slides.length === 0) return;

      registerGsap();
      ScrollTrigger.config({ ignoreMobileResize: true });

      const mm = gsap.matchMedia();

      // Shared pinned discrete-slide setup for both mobile (<768px) and desktop (>=768px)
      // Running under two breakpoint buckets ensures SplitText cleanly re-wraps if resized across md
      const setupPinnedStage = (isMobile: boolean) => {
        const slideEls = gsap.utils.toArray<HTMLElement>("[data-stage-slide]", pinEl);
        if (slideEls.length === 0) return;

        let transitionTl: gsap.core.Timeline | null = null;
        let splits: SplitText[] = [];

        splits = slideEls.map((slideEl) => {
          const headlineEl = slideEl.querySelector<HTMLElement>("[data-slide-headline]");
          return SplitText.create(headlineEl ?? slideEl, {
            type: "lines",
            mask: "lines",
            linesClass: "pb-[0.08em]",
          });
        });

        const getParts = (idx: number) => {
          const el = slideEls[idx];
          return {
            el,
            imageWrap: el.querySelector<HTMLElement>("[data-slide-image]"),
            label: el.querySelector<HTMLElement>("[data-slide-label]"),
            headline: el.querySelector<HTMLElement>("[data-slide-headline]"),
            caption: el.querySelector<HTMLElement>("[data-slide-caption]"),
            lines: splits[idx]?.lines ?? [],
          };
        };

        // Initial resting state: Slide 0 visible, all others cleanly hidden
        slideEls.forEach((el, idx) => {
          const parts = getParts(idx);
          if (idx === 0) {
            gsap.set(el, { autoAlpha: 1, zIndex: 2, pointerEvents: "auto" });
            gsap.set(parts.imageWrap, {
              clipPath: "inset(0% 0% 0% 0%)",
              y: 0,
              opacity: 1,
            });
            gsap.set([parts.label, parts.caption], { opacity: 1, y: 0 });
            gsap.set(parts.headline, { opacity: 1, y: 0 });
            gsap.set(parts.lines, { yPercent: 0 });
          } else {
            gsap.set(el, { autoAlpha: 0, zIndex: 1, pointerEvents: "none" });
            gsap.set(parts.imageWrap, {
              clipPath: "inset(100% 0% 0% 0%)",
              y: isMobile ? 24 : 36,
              opacity: 1,
            });
            gsap.set([parts.label, parts.caption], { opacity: 0, y: 14 });
            gsap.set(parts.lines, { yPercent: 112 });
          }
        });

        let currentIdx = 0;

        const playStepTransition = (fromIdx: number, toIdx: number) => {
          if (fromIdx === toIdx) return;

          transitionTl?.kill();

          slideEls.forEach((el, idx) => {
            if (idx !== fromIdx && idx !== toIdx) {
              gsap.set(el, { autoAlpha: 0, zIndex: 1, pointerEvents: "none" });
            }
          });

          const outParts = getParts(fromIdx);
          const inParts = getParts(toIdx);

          gsap.set(outParts.el, { autoAlpha: 1, zIndex: 2, pointerEvents: "none" });
          gsap.set(inParts.el, { autoAlpha: 1, zIndex: 3, pointerEvents: "auto" });

          gsap.set(inParts.imageWrap, {
            clipPath: "inset(100% 0% 0% 0%)",
            y: isMobile ? 24 : 36,
            opacity: 1,
          });
          gsap.set(inParts.headline, { opacity: 1, y: 0 });
          gsap.set(inParts.lines, { yPercent: 112 });
          gsap.set([inParts.label, inParts.caption], { opacity: 0, y: 14 });

          const tl = gsap.timeline({
            defaults: { overwrite: "auto" },
            onComplete: () => {
              gsap.set(outParts.el, { autoAlpha: 0, zIndex: 1, pointerEvents: "none" });
              gsap.set(
                [outParts.imageWrap, outParts.label, outParts.headline, outParts.caption],
                { clearProps: "transform,opacity" },
              );
            },
          });

          // 1. Outgoing image, label, headline, and caption fade out & drift up
          tl.to(
            [outParts.imageWrap, outParts.label, outParts.headline, outParts.caption],
            {
              opacity: 0,
              y: isMobile ? -20 : -30,
              duration: 0.36,
              ease: "power2.in",
            },
            0,
          );

          // 2. Incoming image reveals bottom -> top using clip-path while lifting
          tl.to(
            inParts.imageWrap,
            {
              clipPath: "inset(0% 0% 0% 0%)",
              y: 0,
              duration: 0.78,
              ease: "power3.out",
            },
            0.24,
          );

          // 3. Incoming headline lines rise from behind their SplitText mask
          tl.to(
            inParts.lines,
            {
              yPercent: 0,
              duration: 0.7,
              stagger: 0.08,
              ease: "power3.out",
            },
            0.42,
          );

          // 4. Label and caption fade in last
          tl.to(
            [inParts.label, inParts.caption],
            {
              opacity: 1,
              y: 0,
              duration: 0.42,
              stagger: 0.06,
              ease: "power2.out",
            },
            0.76,
          );

          transitionTl = tl;
        };

        const stepsCount = slides.length;
        const maxIndex = Math.max(1, stepsCount - 1);
        const scrollPerSlide = isMobile ? 0.68 : 0.92;

        const trigger = ScrollTrigger.create({
          trigger: pinEl,
          start: "top top",
          end: () => `+=${Math.round(maxIndex * window.innerHeight * scrollPerSlide)}`,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          snap:
            stepsCount > 1 && !isMobile
              ? {
                  snapTo: 1 / maxIndex,
                  duration: { min: 0.25, max: 0.55 },
                  delay: 0.08,
                  ease: "power2.inOut",
                }
              : undefined,
          onUpdate: (self) => {
            const nextIdx = Math.min(
              stepsCount - 1,
              Math.max(0, Math.round(self.progress * maxIndex)),
            );
            if (nextIdx !== currentIdx) {
              const prevIdx = currentIdx;
              currentIdx = nextIdx;
              setActiveIndex(nextIdx);
              playStepTransition(prevIdx, nextIdx);
            }
          },
        });

        let active = true;
        document.fonts?.ready.then(() => {
          if (active) ScrollTrigger.refresh();
        });

        return () => {
          active = false;
          transitionTl?.kill();
          trigger.kill();
          splits.forEach((s) => s.revert());
          splits = [];
        };
      };

      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () =>
        setupPinnedStage(false),
      );

      mm.add("(max-width: 767px) and (prefers-reduced-motion: no-preference)", () =>
        setupPinnedStage(true),
      );

      return () => {
        mm.revert();
      };
    },
    { scope: rootRef, dependencies: [slides.length], revertOnUpdate: true },
  );

  return (
    <section
      id={id}
      ref={rootRef}
      aria-labelledby={`${id}-title`}
      className="relative border-t border-[var(--line-soft)] bg-bone"
    >
      <h2 id={`${id}-title`} className="sr-only">
        {sectionLabel}
      </h2>

      {/* Pinned Full-Screen Editorial Stage — Active on BOTH Mobile and Desktop */}
      <div
        ref={pinRef}
        className="h-[100svh] w-full overflow-hidden bg-bone motion-reduce:hidden"
      >
        <div className="relative mx-auto flex h-full max-w-[var(--max)] flex-col justify-between px-[var(--gutter)] pt-[calc(var(--header-h)+1rem)] pb-5 md:pt-[calc(var(--header-h)+1.5rem)] md:pb-10">
          {/* Quiet Section Header + Live Slide Progress */}
          <div className="flex shrink-0 items-center justify-between">
            <p className="label text-mid">
              <span className="text-cocoa">{sectionIndex}</span>
              <span className="mx-3">—</span>
              {sectionLabel}
            </p>
            <div className="flex items-center gap-3" aria-hidden="true">
              <span className="price label text-cocoa">
                {String(activeIndex + 1).padStart(2, "0")}
              </span>
              <span className="h-[1px] w-8 bg-[var(--line)] md:w-10" />
              <span className="price label text-mid">
                {String(slides.length).padStart(2, "0")}
              </span>
            </div>
          </div>

          {/* Stacked Slides Stage: Responsive Mobile Vertical Stack · Desktop 12-Col Split */}
          <div className="relative my-auto h-[74svh] w-full md:h-[72svh]">
            {slides.map((slide, idx) => (
              <article
                key={slide.id}
                data-stage-slide
                aria-hidden={idx !== activeIndex}
                className="absolute inset-0 flex flex-col justify-between gap-4 md:grid md:grid-cols-12 md:gap-x-10 lg:gap-x-16"
              >
                {/* Portrait Image (Top on Mobile · Left on Desktop) */}
                <div className="flex h-[36svh] w-full items-center justify-start sm:h-[40svh] md:col-span-5 md:h-full">
                  <div
                    data-slide-image
                    data-avoid-butterfly="true"
                    data-cursor="view"
                    className={cx(
                      "frame-media relative aspect-[4/5] h-full w-auto overflow-hidden md:aspect-[3/4] md:max-h-[68svh]",
                      slide.fit === "contain"
                        ? "border border-[var(--line-soft)] bg-white"
                        : "bg-bone-deep/45",
                    )}
                  >
                    <Image
                      src={slide.image.src}
                      alt={slide.imageAlt}
                      fill
                      sizes="(min-width: 1024px) 38vw, (min-width: 768px) 45vw, 75vw"
                      placeholder="blur"
                      blurDataURL={slide.image.blur}
                      className={
                        slide.fit === "contain"
                          ? "object-contain p-3 md:p-5"
                          : "object-cover"
                      }
                    />
                  </div>
                </div>

                {/* Editorial Copy Column */}
                <div className="flex flex-1 flex-col justify-between py-1 md:col-span-7 md:h-full md:py-4 lg:col-span-6 lg:col-start-7">
                  {/* Small Label */}
                  <div
                    data-slide-label
                    className="flex items-center justify-between border-b border-[var(--line-soft)] pb-2.5 md:pb-4"
                  >
                    <p className="label text-mid">
                      <span className="text-cocoa">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="mx-3">·</span>
                      {slide.label}
                    </p>
                    <p className="label text-mid">Scroll</p>
                  </div>

                  {/* Large Headline + Caption Below */}
                  <div className="mt-auto pb-1 md:pb-2">
                    <h3
                      data-slide-headline
                      className="display max-w-[14ch] text-[clamp(2.1rem,8.4vw,3.1rem)] !leading-[1.06] text-ink md:text-display"
                    >
                      {renderHeadline(slide.headline, slide.italicWord)}
                    </h3>

                    <div data-slide-caption className="mt-3 max-w-[38ch] pr-12 md:mt-7 md:pr-0">
                      <p className="text-[0.875rem] leading-relaxed text-ink-soft md:text-[0.92rem]">
                        {slide.caption}
                      </p>
                      {slide.action ? (
                        <Link
                          href={slide.action.href}
                          className="label mt-3 inline-flex items-center gap-2 text-ink underline decoration-[var(--line)] underline-offset-8 transition-colors hover:text-cocoa hover:decoration-cocoa md:mt-5"
                        >
                          <span>{slide.action.label}</span>
                          <span aria-hidden="true">→</span>
                        </Link>
                      ) : null}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Minimal Step Strip (Desktop / Tablet; mobile uses top 01 — 04 indicator for clean vertical room) */}
          <div className="hidden shrink-0 items-center justify-between pr-16 md:flex">
            <div className="flex flex-wrap items-center gap-5">
              {slides.map((slide, idx) => (
                <span
                  key={slide.id}
                  className={cx(
                    "label transition-colors duration-300",
                    idx === activeIndex ? "text-ink" : "text-mid/55",
                  )}
                >
                  {slide.label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Reduced-Motion Static Fallback Only */}
      <div className="mx-auto hidden max-w-[var(--max)] px-[var(--gutter)] py-[var(--section-y)] motion-reduce:block">
        <p className="label text-mid">
          <span className="text-cocoa">{sectionIndex}</span>
          <span className="mx-3">—</span>
          {sectionLabel}
        </p>

        <div className="mt-12 space-y-20">
          {slides.map((slide, idx) => (
            <article
              key={slide.id}
              className="grid grid-cols-1 gap-6 md:grid-cols-12 md:items-end md:gap-12"
            >
              <figure
                data-avoid-butterfly="true"
                className={cx(
                  "frame-media relative aspect-[3/4] w-full overflow-hidden md:col-span-5",
                  slide.fit === "contain"
                    ? "border border-[var(--line-soft)] bg-white"
                    : "bg-bone-deep/45",
                )}
              >
                <Image
                  src={slide.image.src}
                  alt={slide.imageAlt}
                  fill
                  sizes="(min-width: 768px) 40vw, 100vw"
                  placeholder="blur"
                  blurDataURL={slide.image.blur}
                  className={
                    slide.fit === "contain"
                      ? "object-contain p-5"
                      : "object-cover"
                  }
                />
              </figure>

              <div className="md:col-span-7">
                <p className="label text-mid">
                  <span className="text-cocoa">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span className="mx-3">·</span>
                  {slide.label}
                </p>

                <h3 className="display mt-4 text-section text-ink">
                  {renderHeadline(slide.headline, slide.italicWord)}
                </h3>

                <p className="mt-4 max-w-[40ch] text-[0.95rem] leading-relaxed text-ink-soft">
                  {slide.caption}
                </p>

                {slide.action ? (
                  <Link
                    href={slide.action.href}
                    className="label mt-5 inline-flex items-center gap-2 text-ink underline decoration-[var(--line)] underline-offset-8 hover:text-cocoa"
                  >
                    <span>{slide.action.label}</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
