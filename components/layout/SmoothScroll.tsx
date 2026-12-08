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

    registerGsap();
    ScrollTrigger.config({ ignoreMobileResize: true });

    // Native touch-scroll velocity & ScrollTrigger sync so mobile swipes
    // drive the Marquee, Hero silk breeze, Butterfly wingbeats, and pinned scenes
    let lastScrollY = window.scrollY;
    let lastScrollTime = performance.now();
    let lenisActive = false;

    const onNativeScroll = () => {
      ScrollTrigger.update();
      if (lenisActive) return;
      const now = performance.now();
      const dt = Math.max(now - lastScrollTime, 8);
      const dy = window.scrollY - lastScrollY;
      lastScrollY = window.scrollY;
      lastScrollTime = now;
      // Normalize px/ms to roughly match Lenis velocity scale (~px per 16ms frame)
      const velocity = (dy / dt) * 16.67;
      emitVelocity(velocity);
    };

    window.addEventListener("scroll", onNativeScroll, { passive: true });

    const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;

    (async () => {
      if (isCoarsePointer) {
        // Keep native iOS/Android inertial scrolling on phones so ScrollTrigger pins never stutter
        return;
      }
      const { default: Lenis } = await import("lenis");
      if (!alive) return;
      const lenis = new Lenis({
        lerp: 0.085,
        smoothWheel: true,
      });
      lenisActive = true;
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
        lenisActive = false;
        gsap.ticker.remove(tick);
        lenis.destroy();
        setScroller(null);
      };
    })();

    return () => {
      alive = false;
      window.removeEventListener("scroll", onNativeScroll);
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
