"use client";

import Image from "next/image";
import { useEffect, useId, useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { WorkImage } from "@/content/site";

export function Lightbox({
  items,
  index,
  onClose,
  onIndex,
}: {
  items: WorkImage[];
  index: number | null;
  onClose: () => void;
  onIndex: (index: number) => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const item = index === null ? null : items[index];

  useEffect(() => {
    if (index === null) return;
    const current = index;
    const previously = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight") onIndex((current + 1) % items.length);
      if (event.key === "ArrowLeft") onIndex((current - 1 + items.length) % items.length);
      if (event.key !== "Tab") return;
      const dialog = document.getElementById("lightbox");
      const focusable = dialog?.querySelectorAll<HTMLElement>("button");
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      previously?.focus();
    };
  }, [index, items.length, onClose, onIndex]);

  return (
    <AnimatePresence>
      {item && index !== null ? (
        <motion.div
          id="lightbox"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-bone"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.77, 0, 0.18, 1] }}
          onPointerUp={(event) => {
            const start = Number((event.currentTarget as HTMLElement).dataset.x || event.clientX);
            const delta = event.clientX - start;
            if (delta > 48) onIndex((index - 1 + items.length) % items.length);
            if (delta < -48) onIndex((index + 1) % items.length);
          }}
          onPointerDown={(event) => {
            (event.currentTarget as HTMLElement).dataset.x = String(event.clientX);
          }}
        >
          <p id={titleId} className="sr-only">
            {item.alt}
          </p>
          <button ref={closeRef} type="button" className="label absolute top-5 right-[var(--gutter)]" onClick={onClose}>
            Close
          </button>
          <button
            type="button"
            className="label absolute top-1/2 left-[var(--gutter)] -translate-y-1/2"
            onClick={() => onIndex((index - 1 + items.length) % items.length)}
          >
            Prev
          </button>
          <button
            type="button"
            className="label absolute top-1/2 right-[var(--gutter)] -translate-y-1/2"
            onClick={() => onIndex((index + 1) % items.length)}
          >
            Next
          </button>
          <motion.figure
            layoutId={`work-${item.id}`}
            className="frame-media w-[min(92vw,880px)] border border-ink"
          >
            <Image
              src={item.src}
              alt={item.alt}
              width={item.width}
              height={item.height}
              className="h-auto max-h-[80vh] w-full object-contain"
              sizes="90vw"
            />
            <figcaption className="label border-t border-ink px-4 py-3 text-mid">
              {String(index + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")} — {item.alt}
            </figcaption>
          </motion.figure>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
