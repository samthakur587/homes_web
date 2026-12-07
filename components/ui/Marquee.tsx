"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/animations/gsap";
import { onVelocity } from "@/lib/animations/lenis";
import { prefersReducedMotion } from "@/lib/utils";

const phrase = "NOW SERVING BENGALURU  ◇  ";

export function Marquee() {
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const node = track.current;
    if (!node) return;
    let x = 0;
    let speed = 0.45;
    let frame = 0;

    const tick = () => {
      const width = node.scrollWidth / 2;
      x -= speed;
      if (width > 0 && Math.abs(x) >= width) x += width;
      node.style.transform = `translate3d(${x}px,0,0)`;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    const unsubscribe = onVelocity((velocity) => {
      speed = 0.45 + Math.min(Math.abs(velocity) * 0.08, 2.4);
    });
    const settle = gsap.delayedCall(0.4, () => {
      speed = Math.max(0.45, speed * 0.92);
    });
    const interval = window.setInterval(() => {
      speed += (0.45 - speed) * 0.08;
    }, 120);

    return () => {
      cancelAnimationFrame(frame);
      unsubscribe();
      settle.kill();
      window.clearInterval(interval);
    };
  }, []);

  const line = `${phrase.repeat(8)}`;

  return (
    <div className="overflow-hidden border-y border-ink py-3" aria-hidden>
      <div ref={track} className="flex w-max whitespace-nowrap">
        <p className="label pr-0 text-ink">{line}</p>
        <p className="label pr-0 text-ink">{line}</p>
      </div>
      <p className="sr-only">Now serving Bengaluru</p>
    </div>
  );
}
