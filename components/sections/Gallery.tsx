"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { LayoutGroup, motion } from "motion/react";
import { Lightbox } from "@/components/ui/Lightbox";
import type { WorkImage, WorkTag } from "@/content/site";
import { gsap, registerGsap, ScrollTrigger } from "@/lib/animations/gsap";
import { cx, prefersReducedMotion } from "@/lib/utils";

const filters: { id: WorkTag; label: string }[] = [
  { id: "blouse", label: "Blouses" },
  { id: "handwork", label: "Handwork" },
  { id: "saree", label: "Saree" },
];

export function Gallery({
  images,
  filterable = false,
}: {
  images: WorkImage[];
  filterable?: boolean;
}) {
  const [filter, setFilter] = useState<WorkTag>("blouse");
  const [open, setOpen] = useState<number | null>(null);
  const grid = useRef<HTMLDivElement>(null);
  const visible = useMemo(
    () => (filterable ? images.filter((image) => image.tags.includes(filter)) : images),
    [filter, filterable, images],
  );

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const cards = grid.current?.querySelectorAll<HTMLElement>("[data-stack]");
    if (!cards?.length) return;
    registerGsap();
    const ctx = gsap.context(() => {
      cards.forEach((card, index) => {
        if (index === cards.length - 1) return;
        gsap.fromTo(
          card,
          { scale: 1 },
          {
            scale: 0.92,
            transformOrigin: "center top",
            ease: "none",
            scrollTrigger: {
              trigger: card,
              start: "top top+=88",
              end: "bottom top+=88",
              scrub: true,
            },
          },
        );
      });
    }, grid);
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    return () => {
      window.removeEventListener("load", refresh);
      ctx.revert();
    };
  }, [filter, visible.length]);

  return (
    <section id="work" aria-labelledby="work-title">
      <div className="mx-auto max-w-[var(--max)] px-[var(--gutter)] py-[var(--section-y)]">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="label text-mid">
              <span className="text-cocoa">04</span>
              <span className="mx-3">—</span>
              The garments
            </p>
            <h2 id="work-title" className="display mt-4 text-section">
              Our work.
            </h2>
          </div>
          {filterable ? (
            <div className="flex gap-6" role="group" aria-label="Filter the work">
              {filters.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={filter === item.id}
                  className={cx("label", filter === item.id ? "text-cocoa" : "text-mid")}
                  onClick={() => {
                    setFilter(item.id);
                    setOpen(null);
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>
          ) : (
            <Link href="/gallery" className="label text-mid hover:text-ink" data-cursor="view">
              All twenty
            </Link>
          )}
        </div>

        {visible.length === 0 ? (
          <p className="mt-16 max-w-[36ch] text-title leading-tight">
            Saree finishing is done to order. These frames are blouses.
          </p>
        ) : (
          <LayoutGroup>
            <div ref={grid} className="mx-auto mt-16 flex max-w-[920px] flex-col">
              {visible.map((image, index) => (
                <div
                  key={image.id}
                  className={cx(
                    "work-card sticky top-[var(--header-h)]",
                    index === visible.length - 1 ? "pb-0" : "pb-[18vh]",
                  )}
                  style={{ zIndex: index + 1 }}
                >
                  <motion.button
                    type="button"
                    data-cursor="view"
                    aria-label={image.alt}
                    layoutId={`work-${image.id}`}
                    className="block w-full bg-bone text-left"
                    onClick={() => setOpen(index)}
                  >
                    <span data-stack className="block origin-top will-change-transform">
                      <span className="mb-3 flex items-baseline justify-between gap-6">
                        <span className="text-[0.8rem] leading-snug text-ink">{image.alt}</span>
                        <span className="label shrink-0 text-mid">{String(index + 1).padStart(2, "0")}</span>
                      </span>
                      <span className="frame-media block h-[min(62vh,640px)] border-t border-[var(--line-soft)]">
                        <Image
                          src={image.src}
                          alt=""
                          width={image.width}
                          height={image.height}
                          placeholder="blur"
                          blurDataURL={image.blur}
                          sizes="(min-width: 1024px) 920px, 100vw"
                          className="photo h-full w-full object-contain"
                        />
                      </span>
                    </span>
                  </motion.button>
                </div>
              ))}
            </div>
            <Lightbox
              items={visible}
              index={open}
              onClose={() => setOpen(null)}
              onIndex={setOpen}
            />
          </LayoutGroup>
        )}
      </div>
    </section>
  );
}
