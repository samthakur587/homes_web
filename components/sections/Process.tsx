"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { steps } from "@/content/site";
import { gsap, registerGsap, ScrollTrigger } from "@/lib/animations/gsap";
import { prefersReducedMotion } from "@/lib/utils";

export function Process() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const desktop = window.matchMedia("(min-width: 768px)");
    if (!desktop.matches) return;
    const pin = root.current?.querySelector<HTMLElement>("[data-pin]");
    if (!pin) return;
    registerGsap();
    const ctx = gsap.context(() => {
      const copies = gsap.utils.toArray<HTMLElement>("[data-step]");
      const frames = gsap.utils.toArray<HTMLElement>("[data-frame]");
      const nums = gsap.utils.toArray<HTMLElement>("[data-num]");
      gsap.set(copies.slice(1), { autoAlpha: 0, y: 28 });
      gsap.set(frames.slice(1), { autoAlpha: 0 });
      gsap.set(nums.slice(1), { yPercent: 110, autoAlpha: 0 });
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: pin,
          start: "top top",
          end: "+=180%",
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
        },
      });
      for (let index = 1; index < copies.length; index += 1) {
        timeline
          .to(copies[index - 1], { autoAlpha: 0, y: -28, duration: 0.45 }, index)
          .to(copies[index], { autoAlpha: 1, y: 0, duration: 0.45 }, index)
          .to(frames[index - 1], { autoAlpha: 0, duration: 0.45 }, index)
          .to(frames[index], { autoAlpha: 1, duration: 0.45 }, index)
          .to(nums[index - 1], { yPercent: -110, autoAlpha: 0, duration: 0.45 }, index)
          .to(nums[index], { yPercent: 0, autoAlpha: 1, duration: 0.45 }, index);
      }
    }, root);
    const onChange = () => ScrollTrigger.refresh();
    desktop.addEventListener("change", onChange);
    return () => {
      desktop.removeEventListener("change", onChange);
      ctx.revert();
    };
  }, []);

  return (
    <section id="process" ref={root} className="border-t border-ink" aria-label="Three steps">
      <div className="process-stack px-[var(--gutter)] py-[var(--section-y)] md:hidden">
        <p className="label text-mid">
          <span className="text-cocoa">02</span>
          <span className="mx-3">—</span>
          The process
        </p>
        <h2 className="display mt-6 text-section">
          Three steps.
        </h2>
        <ol className="mt-10">
          {steps.map((step) => (
            <li key={step.index} className="border-t border-ink py-8">
              <p className="display text-title text-cocoa">{step.index}</p>
              <h3 className="display mt-3 text-title">{step.title}</h3>
              <p className="mt-3 max-w-[36ch] text-ink-soft">{step.line}</p>
              <div className="frame-media mt-6 border border-ink">
                <Image
                  src={step.image.src}
                  alt=""
                  width={step.image.width}
                  height={step.image.height}
                  className="photo aspect-square w-full object-contain"
                />
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div data-pin className="process-pin hidden h-[100svh] overflow-hidden md:block">
        <div className="mx-auto grid h-full max-w-[var(--max)] grid-cols-12 items-center gap-x-5 px-[var(--gutter)]">
          <div className="col-span-5">
            <p className="label text-mid">
              <span className="text-cocoa">02</span>
              <span className="mx-3">—</span>
              The process
            </p>
            <h2 className="display mt-6 text-section">Three steps.</h2>
            <div className="relative mt-10 h-40 overflow-hidden">
              {steps.map((step) => (
                <p key={step.index} data-num className="display absolute text-display leading-none text-cocoa">
                  {step.index}
                </p>
              ))}
            </div>
            <div className="relative mt-4 min-h-28">
              {steps.map((step) => (
                <div key={step.title} data-step className="absolute inset-x-0 top-0">
                  <h3 className="display text-title">{step.title}</h3>
                  <p className="mt-3 max-w-[28ch]">{step.line}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="relative col-span-7 h-[70svh] self-center" data-cursor="view">
            {steps.map((step) => (
              <div key={step.index} data-frame className="frame-media absolute inset-0 border border-ink">
                <Image
                  src={step.image.src}
                  alt={step.image.alt}
                  width={step.image.width}
                  height={step.image.height}
                  sizes="50vw"
                  className="photo h-full w-full object-contain"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
