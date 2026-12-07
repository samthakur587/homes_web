"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const MapCanvas = dynamic(
  () => import("@/components/sections/MapCanvas").then((mod) => mod.MapCanvas),
  {
    ssr: false,
    loading: () => <div className="min-h-[420px] bg-bone-deep" />,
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
      { rootMargin: "160px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="service-area" className="border-t border-ink" aria-labelledby="area-title">
      <div className="mx-auto grid max-w-[var(--max)] grid-cols-4 gap-8 px-[var(--gutter)] py-[var(--section-y)] md:grid-cols-8 lg:grid-cols-12">
        <div className="col-span-4 lg:col-span-4">
          <p className="label text-mid">
            <span className="text-cocoa">03</span>
            <span className="mx-3">—</span>
            The map
          </p>
          <h2 id="area-title" className="display mt-6 text-section">
            Across Bengaluru.
          </h2>
          <p className="label mt-6 text-mid">By appointment.</p>
        </div>
        <div
          className="col-span-4 border border-ink md:col-span-8 lg:col-span-8"
          data-cursor="drag"
          ref={frame}
        >
          {showMap ? <MapCanvas /> : <div className="min-h-[420px] bg-bone-deep" />}
        </div>
      </div>
    </section>
  );
}
