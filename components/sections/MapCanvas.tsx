"use client";

import { useEffect, useRef } from "react";
import type { Map as MapLibreMap } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import area from "@/content/service-area.json";
import { prefersReducedMotion } from "@/lib/utils";

export function MapCanvas() {
  const node = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = node.current;
    if (!element) return;
    let map: MapLibreMap | undefined;
    let cancelled = false;
    let frame = 0;

    (async () => {
      const maplibregl = await import("maplibre-gl");
      if (cancelled || !node.current) return;
      maplibregl.setWorkerUrl(`${window.location.origin}/maplibre-gl-worker.mjs`);
      map = new maplibregl.Map({
        container: node.current,
        attributionControl: false,
        style: {
          version: 8,
          sources: {},
          layers: [
            {
              id: "ground",
              type: "background",
              paint: { "background-color": "#E7E2D8" },
            },
          ],
        },
        bounds: [
          [77.45, 12.82],
          [77.8, 13.16],
        ],
        fitBoundsOptions: { padding: 28 },
        dragRotate: false,
        pitchWithRotate: false,
      });
      map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
      map.on("load", () => {
        if (!map) return;
        map.addSource("area", {
          type: "geojson",
          data: area as never,
        });
        map.addLayer({
          id: "area-fill",
          type: "fill",
          source: "area",
          paint: { "fill-color": "#5A3A2E", "fill-opacity": prefersReducedMotion() ? 0.35 : 0 },
        });
        map.addLayer({
          id: "area-line",
          type: "line",
          source: "area",
          paint: { "line-color": "#0E0E0E", "line-width": 0.6, "line-opacity": 0.35 },
        });
        if (prefersReducedMotion()) return;
        const started = performance.now();
        const draw = (now: number) => {
          if (cancelled || !map?.isStyleLoaded()) return;
          const t = Math.min(1, Math.max(0, (now - started) / 900));
          map.setPaintProperty("area-fill", "fill-opacity", (1 - (1 - t) ** 3) * 0.38);
          if (t < 1) frame = requestAnimationFrame(draw);
        };
        frame = requestAnimationFrame(draw);
      });
    })();

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      map?.remove();
    };
  }, []);

  return <div ref={node} className="h-full min-h-[420px] w-full" />;
}
