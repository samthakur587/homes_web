"use client";

import Image from "next/image";
import { useLayoutEffect, useRef } from "react";
import { serviceImage, services as fallbackServices } from "@/content/site";
import { gsap, registerGsap } from "@/lib/animations/gsap";
import { prefersReducedMotion } from "@/lib/utils";

type Service = { index: string; title: string; line: string };

export function Services({ items = fallbackServices }: { items?: readonly Service[] }) {
  const list = useRef<HTMLUListElement>(null);

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const rules = list.current?.querySelectorAll<HTMLElement>(".rule-draw");
    if (!rules?.length) return;
    registerGsap();
    const tween = gsap.fromTo(
      rules,
      { scaleX: 0 },
      {
        scaleX: 1,
        duration: 0.8,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: { trigger: list.current, start: "top 75%" },
      },
    );
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, []);

  return (
    <section id="services" className="border-t border-ink" aria-labelledby="services-title">
      <div className="mx-auto grid max-w-[var(--max)] grid-cols-4 gap-10 px-[var(--gutter)] py-[var(--section-y)] md:grid-cols-8 lg:grid-cols-12">
        <div className="col-span-4 lg:col-span-5">
          <p className="label text-mid">
            <span className="text-cocoa">05</span>
            <span className="mx-3">—</span>
            What we offer
          </p>
          <h2 id="services-title" className="display mt-6 text-section">
            Crafted for every <span className="serif">occasion.</span>
          </h2>
          <div className="frame-media mt-10 hidden border border-ink lg:block" data-cursor="view">
            <Image
              src={serviceImage.src}
              alt="A finished blouse from the studio"
              width={serviceImage.width}
              height={serviceImage.height}
              placeholder="blur"
              blurDataURL={serviceImage.blur}
              className="photo h-auto w-full object-cover"
              sizes="40vw"
            />
          </div>
        </div>
        <ul ref={list} className="col-span-4 lg:col-span-7">
          {items.map((item) => (
            <li key={item.index} className="py-7">
              <div className="rule rule-draw mb-6" />
              <div className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
                <span className="label text-cocoa">{item.index}</span>
                <h3 className="display text-title">{item.title}</h3>
                <span />
                <p className="max-w-[36ch] text-ink-soft">{item.line}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
