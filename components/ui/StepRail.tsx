"use client";

import { useEffect, useRef } from "react";
import { gsap, registerGsap } from "@/lib/animations/gsap";
import { prefersReducedMotion } from "@/lib/utils";

const steps = ["Pickup", "Design", "Stitch", "Deliver"];

export function StepRail() {
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const items = ref.current?.querySelectorAll<HTMLElement>("[data-rail]");
    if (!items?.length) return;
    registerGsap();
    gsap.set(items, { opacity: 0.25 });
    const tween = gsap.to(items, {
      opacity: 1,
      duration: 0.45,
      stagger: 0.12,
      delay: 0.7,
      ease: "power2.out",
    });
    return () => {
      tween.kill();
    };
  }, []);

  return (
    <p ref={ref} className="label flex flex-wrap gap-x-3 gap-y-2 text-ink">
      {steps.map((step, index) => (
        <span key={step} className="inline-flex items-center gap-3">
          <span data-rail>{step}</span>
          {index < steps.length - 1 ? (
            <span aria-hidden className="text-mid">
              ·
            </span>
          ) : null}
        </span>
      ))}
    </p>
  );
}
