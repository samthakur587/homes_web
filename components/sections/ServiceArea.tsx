"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";

const MapCanvas = dynamic(
  () => import("@/components/sections/MapCanvas").then((mod) => mod.MapCanvas),
  {
    ssr: false,
    loading: () => <div className="min-h-[480px] bg-bone-deep lg:min-h-[560px]" />,
  },
);

export function ServiceArea() {
  const frame = useRef<HTMLDivElement>(null);
  const [showMap, setShowMap] = useState(false);

  useEffect(() => {
    const node = frame.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setShowMap(true);
        observer.disconnect();
      },
      { rootMargin: "240px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="service-area" aria-labelledby="area-title" className="border-t border-[var(--line-soft)]">
      <div className="mx-auto grid max-w-[var(--max)] grid-cols-4 gap-8 px-[var(--gutter)] py-[var(--section-y)] md:grid-cols-8 lg:grid-cols-12">
        <div className="col-span-4 flex flex-col justify-between lg:col-span-4">
          <div>
            <p className="label text-mid">
              <span className="text-cocoa">08</span>
              <span className="mx-3">—</span>
              Where we visit
            </p>
            <h2 id="area-title" className="display mt-6 text-section">
              Across <span className="serif">Bengaluru.</span>
            </h2>
            <p className="mt-6 max-w-[30ch] text-ink-soft">
              Doorstep measurements, pickup, and delivery across our served Bengaluru pincodes.
            </p>
          </div>
          <div className="mt-10 border-t border-[var(--line-soft)] pt-5">
            <p className="label text-mid">{site.hoursLong}</p>
            <p className="label mt-2 text-mid">Drag to pan · Use + / − to zoom</p>
          </div>
        </div>
        <div
          className="col-span-4 border border-[var(--line)] md:col-span-8 lg:col-span-8"
          data-cursor="drag"
          data-avoid-butterfly="true"
          ref={frame}
        >
          {showMap ? (
            <MapCanvas />
          ) : (
            <div className="min-h-[480px] bg-bone-deep lg:min-h-[560px]" />
          )}
        </div>
      </div>
    </section>
  );
}
