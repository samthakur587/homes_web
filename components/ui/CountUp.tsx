"use client";

import { useEffect, useRef } from "react";
import { gsap, registerGsap } from "@/lib/animations/gsap";
import { prefersReducedMotion } from "@/lib/utils";

export function CountUp({
  value,
  prefix,
}: {
  value: number;
  prefix?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const formatted = `${prefix ? `${prefix} ` : ""}₹${value.toLocaleString("en-IN")}`;
    if (prefersReducedMotion()) {
      node.textContent = formatted;
      return;
    }
    registerGsap();
    const state = { n: 0 };
    const tween = gsap.to(state, {
      n: value,
      duration: 1.15,
      ease: "power3.out",
      scrollTrigger: { trigger: node, start: "top 88%" },
      onUpdate: () => {
        node.textContent = `${prefix ? `${prefix} ` : ""}₹${Math.round(state.n).toLocaleString("en-IN")}`;
      },
    });
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [prefix, value]);

  return (
    <span ref={ref} className="price">
      {prefix ? `${prefix} ` : ""}₹{value.toLocaleString("en-IN")}
    </span>
  );
}
