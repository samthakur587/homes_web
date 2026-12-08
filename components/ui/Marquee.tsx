"use client";

import { useEffect, useRef } from "react";
import { onVelocity } from "@/lib/animations/lenis";
import { prefersReducedMotion } from "@/lib/utils";

const PHRASE = "NOW SERVING BENGALURU";
const ITEMS = Array.from({ length: 6 }, (_, idx) => idx);

export function Marquee() {
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    if (!root || !track || prefersReducedMotion()) return;

    let raf = 0;
    let visible = true;
    let offset = 0;
    let velocityBoost = 0;
    let lastTime = performance.now();

    const offVelocity = onVelocity((v) => {
      velocityBoost = Math.max(-180, Math.min(180, v * 5.5));
    });

    const tick = (now: number) => {
      if (!visible || document.hidden) {
        raf = 0;
        return;
      }
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const halfWidth = track.scrollWidth * 0.5;
      if (halfWidth > 0) {
        velocityBoost *= Math.exp(-dt * 4.5);
        const speed = 34 + Math.abs(velocityBoost);
        const direction = velocityBoost < -8 ? -1 : 1;
        offset = (offset + speed * direction * dt) % halfWidth;
        if (offset < 0) offset += halfWidth;
        track.style.transform = `translate3d(${-offset}px, 0, 0)`;
      }
      raf = requestAnimationFrame(tick);
    };

    const start = () => {
      if (raf) return;
      lastTime = performance.now();
      raf = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = Boolean(entry?.isIntersecting);
        if (visible) start();
      },
      { rootMargin: "80px 0px" },
    );
    observer.observe(root);
    start();

    return () => {
      if (raf) cancelAnimationFrame(raf);
      observer.disconnect();
      offVelocity();
    };
  }, []);

  return (
    <div
      ref={rootRef}
      className="overflow-hidden border-b border-[var(--line-soft)] bg-bone py-5"
      aria-label={PHRASE}
    >
      <div
        ref={trackRef}
        className="flex w-max whitespace-nowrap will-change-transform"
        data-stitch
      >
        {[0, 1].map((dup) => (
          <div key={dup} className="flex shrink-0 items-center" aria-hidden={dup === 1}>
            {ITEMS.map((item) => (
              <span key={item} className="label inline-flex items-center gap-8 pr-8 text-ink">
                <span>{PHRASE}</span>
                <span aria-hidden className="text-cocoa">
                  ◇
                </span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
