"use client";

import Image from "next/image";
import { useRef } from "react";
import { steps } from "@/content/site";
import { gsap, registerGsap, ScrollTrigger, useGSAP } from "@/lib/animations/gsap";

export function Process() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const scopeEl = root.current;
      const pin = scopeEl?.querySelector<HTMLElement>("[data-pin]");
      if (!scopeEl || !pin) return;

      registerGsap();
      ScrollTrigger.config({ ignoreMobileResize: true });

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const copies = gsap.utils.toArray<HTMLElement>("[data-step]", pin);
        const frames = gsap.utils.toArray<HTMLElement>("[data-frame]", pin);
        const nums = gsap.utils.toArray<HTMLElement>("[data-num]", pin);

        gsap.set(copies.slice(1), { autoAlpha: 0, y: 24 });
        gsap.set(copies[0], { autoAlpha: 1, y: 0 });
        gsap.set(frames.slice(1), {
          clipPath: "inset(100% 0% 0% 0%)",
          autoAlpha: 1,
        });
        gsap.set(frames[0], { clipPath: "inset(0% 0% 0% 0%)", autoAlpha: 1 });
        gsap.set(nums.slice(1), { yPercent: 110, autoAlpha: 0 });
        gsap.set(nums[0], { yPercent: 0, autoAlpha: 1 });

        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: pin,
            start: "top top",
            end: () =>
              `+=${Math.round(window.innerHeight * (window.innerWidth < 768 ? 1.5 : 1.8))}`,
            pin: true,
            scrub: 0.65,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        for (let index = 1; index < copies.length; index += 1) {
          timeline
            .to(copies[index - 1], { autoAlpha: 0, y: -24, duration: 0.45, ease: "none" }, index)
            .to(copies[index], { autoAlpha: 1, y: 0, duration: 0.45, ease: "none" }, index)
            .to(
              frames[index],
              { clipPath: "inset(0% 0% 0% 0%)", duration: 0.55, ease: "none" },
              index,
            )
            .to(
              nums[index - 1],
              { yPercent: -110, autoAlpha: 0, duration: 0.45, ease: "none" },
              index,
            )
            .to(nums[index], { yPercent: 0, autoAlpha: 1, duration: 0.45, ease: "none" }, index);
        }

        return () => {
          timeline.scrollTrigger?.kill();
          timeline.kill();
        };
      });

      return () => {
        mm.revert();
      };
    },
    { scope: root },
  );

  return (
    <section id="process" ref={root} aria-label="Three steps" className="border-b border-[var(--line-soft)]">
      {/* Reduced-motion static fallback only */}
      <div className="process-stack hidden px-[var(--gutter)] py-[var(--section-y)] motion-reduce:block">
        <p className="label text-mid">
          <span className="text-cocoa">02</span>
          <span className="mx-3">—</span>
          The process
        </p>
        <h2 className="display mt-6 text-section">Three steps.</h2>
        <ol className="mt-10">
          {steps.map((step) => (
            <li key={step.index} className="border-t border-[var(--line-soft)] py-8">
              <p className="display text-title text-cocoa">{step.index}</p>
              <h3 className="display mt-3 text-title">{step.title}</h3>
              <p className="mt-3 max-w-[36ch] text-ink-soft">{step.line}</p>
              <div className="frame-media mt-6 bg-bone-deep/45">
                <Image
                  src={step.image.src.replace("/images/work-", "/images/rack/work-")}
                  alt={step.image.alt}
                  width={step.image.width}
                  height={step.image.height}
                  className="photo aspect-square w-full object-contain p-4"
                />
              </div>
            </li>
          ))}
        </ol>
      </div>

      {/* Pinned Scrub Stage — Active on BOTH Mobile and Desktop */}
      <div
        data-pin
        className="process-pin h-[100svh] overflow-hidden bg-bone motion-reduce:hidden"
      >
        <div className="mx-auto flex h-full max-w-[var(--max)] flex-col justify-between gap-4 px-[var(--gutter)] pt-[calc(var(--header-h)+1.25rem)] pb-6 md:grid md:grid-cols-12 md:items-center md:gap-x-6 md:pt-0 md:pb-0">
          <div className="shrink-0 md:col-span-5">
            <div className="flex items-baseline justify-between gap-4 md:block">
              <p className="label text-mid">
                <span className="text-cocoa">02</span>
                <span className="mx-3">—</span>
                The process
              </p>
              <h2 className="display text-[1.85rem] text-ink md:mt-6 md:text-section">
                Three steps.
              </h2>
            </div>

            <div className="mt-6 grid grid-cols-12 items-start gap-4 md:mt-10 md:block">
              <div className="relative col-span-4 h-16 overflow-hidden sm:h-20 md:h-28 lg:h-36">
                {steps.map((step) => (
                  <p
                    key={step.index}
                    data-num
                    className="display absolute inset-x-0 top-0 text-[3.4rem] leading-none text-cocoa sm:text-[4.25rem] md:text-display"
                  >
                    {step.index}
                  </p>
                ))}
              </div>
              <div className="relative col-span-8 min-h-[6.75rem] overflow-hidden md:mt-4 md:min-h-32 md:overflow-visible">
                {steps.map((step) => (
                  <div key={step.title} data-step className="absolute inset-x-0 top-0">
                    <h3 className="display text-[1.6rem] leading-[0.98] md:text-title">
                      {step.title}
                    </h3>
                    <p className="mt-2 max-w-[30ch] text-[0.9rem] leading-snug text-ink-soft md:mt-3 md:text-[1rem]">
                      {step.line}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div
            className="relative min-h-[44svh] flex-1 md:col-span-7 md:h-[70svh] md:min-h-0 md:flex-none md:self-center"
            data-cursor="view"
            data-avoid-butterfly="true"
          >
            {steps.map((step, index) => (
              <div
                key={step.index}
                data-frame
                className="frame-media absolute inset-0 bg-bone-deep"
                style={{ zIndex: index + 1 }}
              >
                <Image
                  src={step.image.src.replace("/images/work-", "/images/rack/work-")}
                  alt={step.image.alt}
                  width={step.image.width}
                  height={step.image.height}
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className="photo h-full w-full object-contain p-5 md:p-8"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
