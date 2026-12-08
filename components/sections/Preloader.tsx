"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";

const WORDS = site.wordmark.split(" ");

export function Preloader() {
  const count = useRef<HTMLParagraphElement>(null);
  const [entered, setEntered] = useState(false);
  const [gone, setGone] = useState(false);
  const [hide, setHide] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || sessionStorage.getItem("cocoa-introduced") === "1") {
      queueMicrotask(() => setHide(true));
      return;
    }

    const enterFrame = requestAnimationFrame(() => setEntered(true));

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
        window.setTimeout(() => setGone(true), 90);
        window.setTimeout(() => setHide(true), 640);
      }
    }, 40);

    document.fonts.ready.then(() => {
      ready = true;
    });

    const cap = window.setTimeout(() => {
      ready = true;
    }, 520);

    return () => {
      cancelAnimationFrame(enterFrame);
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
        transition: "clip-path 0.55s cubic-bezier(0.77, 0, 0.18, 1)",
      }}
    >
      <div className="flex w-full items-end justify-between gap-6 px-[var(--gutter)] pb-8">
        <p className="display flex flex-wrap gap-x-[0.28em] text-[clamp(2.4rem,8vw,6.2rem)] leading-none text-bone">
          {WORDS.map((word, index) => (
            <span key={word} className="inline-block overflow-hidden pb-[0.08em]">
              <span
                className="inline-block"
                style={{
                  transform: entered ? "translateY(0%)" : "translateY(110%)",
                  transition: `transform 0.55s cubic-bezier(0.77, 0, 0.18, 1) ${index * 70}ms`,
                }}
              >
                {word}
              </span>
            </span>
          ))}
        </p>
        <p ref={count} className="price shrink-0 text-2xl text-bone">
          000
        </p>
      </div>
    </div>
  );
}
