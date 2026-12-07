"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { gsap, registerGsap, ScrollTrigger } from "@/lib/animations/gsap";
import { emitVelocity, setScroller } from "@/lib/animations/lenis";
import { prefersReducedMotion } from "@/lib/utils";

export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    if (prefersReducedMotion()) return;
    let alive = true;
    let removeTicker: (() => void) | undefined;

    (async () => {
      const { default: Lenis } = await import("lenis");
      if (!alive) return;
      registerGsap();
      const lenis = new Lenis({
        lerp: 0.085,
        smoothWheel: true,
      });
      lenis.on("scroll", (instance) => {
        ScrollTrigger.update();
        emitVelocity(instance.velocity);
      });
      const tick = (time: number) => {
        lenis.raf(time * 1000);
      };
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      setScroller(lenis);
      removeTicker = () => {
        gsap.ticker.remove(tick);
        lenis.destroy();
        setScroller(null);
      };
    })();

    return () => {
      alive = false;
      removeTicker?.();
    };
  }, []);

  useEffect(() => {
    if (prefersReducedMotion()) {
      window.scrollTo(0, 0);
      return;
    }
    window.scrollTo(0, 0);
    ScrollTrigger.refresh();
  }, [pathname]);

  return children;
}
