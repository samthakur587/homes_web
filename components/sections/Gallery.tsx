"use client";

import Image from "next/image";
import { useMemo, useRef, useState } from "react";
import { LayoutGroup, motion } from "motion/react";
import { WardrobeRack } from "@/components/sections/WardrobeRack";
import { Lightbox } from "@/components/ui/Lightbox";
import type { WorkImage, WorkTag } from "@/content/site";
import { gsap, registerGsap, ScrollTrigger, useGSAP } from "@/lib/animations/gsap";
import { cx, prefersReducedMotion } from "@/lib/utils";

const filters: { id: WorkTag; label: string }[] = [
  { id: "blouse", label: "Blouses" },
  { id: "handwork", label: "Handwork" },
  { id: "saree", label: "Saree" },
];

const ARCHIVE_LAYOUT = [
  { colClass: "col-span-4 md:col-span-5 lg:col-span-7", aspectClass: "aspect-[4/4.3]" },
  { colClass: "col-span-4 md:col-span-3 md:mt-24 lg:col-span-4 lg:col-start-9 lg:mt-32", aspectClass: "aspect-[4/4.8]" },
  { colClass: "col-span-4 md:col-span-3 md:mt-20 lg:col-span-4 lg:mt-28", aspectClass: "aspect-[4/4.8]" },
  { colClass: "col-span-4 md:col-span-5 lg:col-span-7 lg:col-start-6", aspectClass: "aspect-[4/3.9]" },
  { colClass: "col-span-4 md:col-span-4 lg:col-span-5 lg:col-start-2", aspectClass: "aspect-[4/4.4]" },
  { colClass: "col-span-4 md:col-span-4 md:mt-16 lg:col-span-5 lg:col-start-8 lg:mt-24", aspectClass: "aspect-[4/4.4]" },
];

function ArchiveGallery({ images }: { images: WorkImage[] }) {
  const [filter, setFilter] = useState<WorkTag>("blouse");
  const [open, setOpen] = useState<number | null>(null);
  const root = useRef<HTMLElement>(null);

  const visible = useMemo(
    () => images.filter((image) => image.tags.includes(filter)),
    [filter, images],
  );

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const scopeEl = root.current;
      if (!scopeEl) return;
      registerGsap();

      const curtains = gsap.utils.toArray<HTMLElement>("[data-curtain]", scopeEl);
      curtains.forEach((curtain) => {
        gsap.fromTo(
          curtain,
          { clipPath: "inset(12% 0% 0% 0%)", opacity: 0.72 },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            opacity: 1,
            duration: 0.85,
            ease: "power3.out",
            scrollTrigger: {
              trigger: curtain,
              start: "top 88%",
              once: true,
            },
          },
        );
      });

      const refresh = () => ScrollTrigger.refresh();
      window.addEventListener("load", refresh);
      return () => {
        window.removeEventListener("load", refresh);
      };
    },
    { scope: root, dependencies: [filter, visible.length], revertOnUpdate: true },
  );

  return (
    <section id="work" ref={root} aria-labelledby="work-title" className="border-t border-[var(--line-soft)]">
      <div className="mx-auto max-w-[var(--max)] px-[var(--gutter)] py-[var(--section-y)]">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="label text-mid">
              <span className="text-cocoa">03</span>
              <span className="mx-3">—</span>
              The garments
            </p>
            <h1 id="work-title" className="display mt-4 text-section">
              Our <span className="serif">work.</span>
            </h1>
          </div>
          <div className="flex gap-6" role="group" aria-label="Filter the work">
            {filters.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={filter === item.id}
                className={cx(
                  "label pb-1 transition-colors",
                  filter === item.id
                    ? "border-b border-cocoa text-cocoa"
                    : "text-mid hover:text-ink",
                )}
                onClick={() => {
                  setFilter(item.id);
                  setOpen(null);
                }}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {visible.length === 0 ? (
          <p className="mt-16 max-w-[36ch] text-title leading-tight">
            Saree finishing is done to order. These frames are blouses.
          </p>
        ) : (
          <LayoutGroup>
            <div className="mt-14 grid grid-cols-4 gap-x-6 gap-y-16 md:grid-cols-8 md:gap-y-24 lg:grid-cols-12">
              {visible.map((image, index) => {
                const layout = ARCHIVE_LAYOUT[index % ARCHIVE_LAYOUT.length];
                return (
                  <div key={image.id} className={layout.colClass}>
                    <motion.button
                      type="button"
                      data-cursor="view"
                      aria-label={image.alt}
                      layoutId={`work-${image.id}`}
                      className="group block w-full text-left"
                      onClick={() => setOpen(index)}
                    >
                      <span
                        data-curtain
                        className={cx(
                          "frame-media block w-full bg-bone-deep/45",
                          layout.aspectClass,
                        )}
                      >
                        <Image
                          src={image.src.replace("/images/work-", "/images/rack/work-")}
                          alt=""
                          width={image.width}
                          height={image.height}
                          placeholder="blur"
                          blurDataURL={image.blur}
                          sizes="(min-width: 1024px) 55vw, 100vw"
                          className="photo h-full w-full object-contain p-3 md:p-5"
                        />
                      </span>
                      <span className="mt-3 flex items-baseline justify-between gap-4 border-t border-[var(--line-soft)] pt-2.5">
                        <span className="text-[0.85rem] leading-snug text-ink">{image.alt}</span>
                        <span className="label shrink-0 text-cocoa">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                      </span>
                    </motion.button>
                  </div>
                );
              })}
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

export function Gallery({
  images,
  filterable = false,
}: {
  images: WorkImage[];
  filterable?: boolean;
}) {
  if (filterable) {
    return <ArchiveGallery images={images} />;
  }
  return <WardrobeRack images={images} />;
}
