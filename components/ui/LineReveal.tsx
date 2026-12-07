"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap, registerGsap } from "@/lib/animations/gsap";
import { prefersReducedMotion } from "@/lib/utils";

export function LineReveal({
  lines,
  className,
  immediate = true,
}: {
  lines: React.ReactNode[];
  className?: string;
  immediate?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const inners = ref.current?.querySelectorAll<HTMLElement>("[data-line-inner]");
    if (!inners?.length) return;
    registerGsap();
    const tween = gsap.fromTo(
      inners,
      { yPercent: 110 },
      {
        yPercent: 0,
        duration: 0.9,
        stagger: 0.08,
        ease: "power3.out",
        delay: immediate ? 0.2 : 0,
        scrollTrigger: immediate
          ? undefined
          : { trigger: ref.current, start: "top 82%" },
      },
    );
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [immediate]);

  return (
    <span ref={ref} className={className}>
      {lines.map((line, index) => (
        <span key={index} className="block overflow-hidden">
          <span data-line-inner className="motion-line block">
            {line}
          </span>
        </span>
      ))}
    </span>
  );
}
