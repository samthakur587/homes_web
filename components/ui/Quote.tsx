"use client";

import { useEffect, useRef } from "react";
import { gsap, registerGsap } from "@/lib/animations/gsap";
import { prefersReducedMotion } from "@/lib/utils";

export function Quote({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const words = text.split(" ");

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const nodes = ref.current?.querySelectorAll<HTMLElement>("span");
    if (!nodes?.length) return;
    registerGsap();
    gsap.set(nodes, { opacity: 0.72 });
    const tween = gsap.to(nodes, {
      opacity: 1,
      stagger: 0.04,
      ease: "none",
      scrollTrigger: {
        trigger: ref.current,
        start: "top 75%",
        end: "bottom 55%",
        scrub: true,
      },
    });
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [text]);

  return (
    <p ref={ref} className="display text-section">
      {words.map((word, index) => (
        <span key={`${word}-${index}`} className="mr-[0.28em] inline-block">
          {word}
        </span>
      ))}
    </p>
  );
}
