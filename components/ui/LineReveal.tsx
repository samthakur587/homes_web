"use client";

import { useRef } from "react";
import { gsap, registerGsap, useGSAP } from "@/lib/animations/gsap";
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

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      registerGsap();
      const inners = ref.current?.querySelectorAll<HTMLElement>("[data-line-inner]");
      if (!inners?.length) return;
      gsap.fromTo(
        inners,
        { yPercent: 112 },
        {
          yPercent: 0,
          duration: 0.9,
          stagger: 0.09,
          ease: "power3.out",
          delay: immediate ? 0.2 : 0,
          scrollTrigger: immediate
            ? undefined
            : { trigger: ref.current, start: "top 82%" },
        },
      );
    },
    { scope: ref, dependencies: [immediate] },
  );

  return (
    <span ref={ref} className={className}>
      {lines.map((line, index) => (
        <span key={index} className="block overflow-hidden pb-[0.06em]">
          <span data-line-inner className="motion-line block will-change-transform">
            {line}
          </span>
        </span>
      ))}
    </span>
  );
}
