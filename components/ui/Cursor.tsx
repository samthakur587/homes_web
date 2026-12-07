"use client";

import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/utils";

export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");

  useEffect(() => {
    if (prefersReducedMotion()) return;
    if (window.matchMedia("(hover: none)").matches) return;
    const node = dot.current;
    if (!node) return;
    let x = 0;
    let y = 0;
    let cx = 0;
    let cy = 0;
    let frame = 0;

    const move = (event: PointerEvent) => {
      x = event.clientX;
      y = event.clientY;
      const target = event.target as HTMLElement | null;
      const marked = target?.closest<HTMLElement>("[data-cursor]");
      setLabel(marked?.dataset.cursor?.toUpperCase() ?? "");
    };

    const loop = () => {
      cx += (x - cx) * 0.28;
      cy += (y - cy) * 0.28;
      node.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%)`;
      frame = requestAnimationFrame(loop);
    };

    window.addEventListener("pointermove", move);
    frame = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener("pointermove", move);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div
      ref={dot}
      aria-hidden
      className="cursor pointer-events-none fixed top-0 left-0 z-[90] hidden mix-blend-difference md:block"
    >
      <div
        className={
          label
            ? "grid h-16 w-16 place-items-center rounded-none border border-bone bg-ink text-bone"
            : "h-2 w-2 bg-bone"
        }
      >
        {label ? <span className="label text-[0.6rem] text-bone">{label}</span> : null}
      </div>
    </div>
  );
}
