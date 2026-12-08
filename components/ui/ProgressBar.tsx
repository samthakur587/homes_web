"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { registerGsap, ScrollTrigger } from "@/lib/animations/gsap";
import { prefersReducedMotion } from "@/lib/utils";

export function ProgressBar() {
  const bar = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const home = pathname === "/";

  useEffect(() => {
    if (!home || prefersReducedMotion()) return;
    registerGsap();
    const trigger = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => {
        if (bar.current) bar.current.style.transform = `scaleX(${self.progress})`;
      },
    });
    return () => trigger.kill();
  }, [home]);

  if (!home) return null;

  return (
    <div className="progress-rule pointer-events-none fixed top-0 right-0 left-0 z-[60] h-0.5" aria-hidden>
      <div ref={bar} className="h-full w-full origin-left scale-x-0 bg-ink" />
    </div>
  );
}
