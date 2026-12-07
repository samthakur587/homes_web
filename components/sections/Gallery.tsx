"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { LayoutGroup, motion } from "motion/react";
import { Lightbox } from "@/components/ui/Lightbox";
import type { WorkImage, WorkTag } from "@/content/site";
import { gsap, registerGsap } from "@/lib/animations/gsap";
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
    const figures = grid.current?.querySelectorAll<HTMLElement>("[data-tile]");
    if (!figures?.length) return;
    registerGsap();
    const tween = gsap.fromTo(
      figures,
      { y: 28, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.8,
        stagger: 0.06,
        ease: "power3.out",
        scrollTrigger: { trigger: grid.current, start: "top 80%" },
      },
    );
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [filter, visible.length]);

  return (
    <section id="work" className="border-t border-ink" aria-labelledby="work-title">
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
            <div ref={grid} className="mt-12 grid grid-cols-4 gap-3 md:grid-cols-8 lg:grid-cols-12 lg:gap-5">
              {visible.map((image, index) => (
                <motion.button
                  key={image.id}
                  type="button"
                  data-tile
                  data-cursor="view"
                  aria-label={image.alt}
                  layoutId={`work-${image.id}`}
                  className={cx(
                    "frame-media col-span-4 border border-ink text-left md:col-span-4",
                    image.span,
                  )}
                  onClick={() => setOpen(index)}
                >
                  <Image
                    src={image.src}
                    alt={image.alt}
                    width={image.width}
                    height={image.height}
                    placeholder="blur"
                    blurDataURL={image.blur}
                    sizes="(min-width: 1024px) 40vw, (min-width: 768px) 50vw, 100vw"
                    className="photo aspect-square w-full object-contain"
                  />
                </motion.button>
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
