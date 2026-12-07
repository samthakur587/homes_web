"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";

export function Preloader() {
  const count = useRef<HTMLParagraphElement>(null);
  const [gone, setGone] = useState(false);
  const [hide, setHide] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || sessionStorage.getItem("cocoa-introduced") === "1") {
      queueMicrotask(() => setHide(true));
      return;
    }

    let value = 0;
    let ready = false;
    const started = performance.now();
    const timer = window.setInterval(() => {
      const elapsed = performance.now() - started;
      const ceiling = ready ? 100 : Math.min(92, 20 + elapsed / 8);
      value += Math.max(2, (ceiling - value) * 0.28);
      if (value > 99 && ready) value = 100;
      if (count.current) count.current.textContent = String(Math.round(value)).padStart(3, "0");
      if (value >= 100 && ready) {
        window.clearInterval(timer);
        sessionStorage.setItem("cocoa-introduced", "1");
        window.setTimeout(() => setGone(true), 80);
        window.setTimeout(() => setHide(true), 560);
      }
    }, 40);

    document.fonts.ready.then(() => {
      ready = true;
    });

    const cap = window.setTimeout(() => {
      ready = true;
    }, 480);

    return () => {
      window.clearInterval(timer);
      window.clearTimeout(cap);
    };
  }, []);

  if (hide) return null;

  return (
    <div
      aria-hidden
      className="preloader pointer-events-none fixed inset-0 z-[70] flex items-end bg-ink text-bone"
      style={{
        clipPath: gone ? "inset(0 0 100% 0)" : "inset(0 0 0 0)",
        transition: "clip-path 0.45s cubic-bezier(0.77, 0, 0.18, 1)",
      }}
    >
      <div className="flex w-full items-end justify-between px-[var(--gutter)] pb-8">
        <p className="display text-[clamp(2.5rem,8vw,6rem)] leading-none text-bone">{site.wordmark}</p>
        <p ref={count} className="price text-2xl">
          000
        </p>
      </div>
    </div>
  );
}
