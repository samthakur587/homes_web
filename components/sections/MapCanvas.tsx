"use client";

import { useEffect, useRef, useState } from "react";
import type { Map as MapLibreMap } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import area from "@/content/service-area.json";
import { prefersReducedMotion } from "@/lib/utils";

export function MapCanvas() {
  const node = useRef<HTMLDivElement>(null);
  const [hoveredPin, setHoveredPin] = useState<string | null>(null);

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
        attributionControl: { compact: true },
        style: "https://tiles.openfreemap.org/styles/positron",
        center: [77.5946, 12.9716],
        zoom: 10.7,
        bounds: [
          [77.45, 12.82],
          [77.8, 13.15],
        ],
        fitBoundsOptions: { padding: 36 },
        dragRotate: false,
        pitchWithRotate: false,
        scrollZoom: false,
      });

      map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");

      map.on("load", () => {
        if (!map || cancelled) return;

        // Place our service polygon beneath place/street symbol labels so Bengaluru area names stay crisp on top
        const layers = map.getStyle()?.layers ?? [];
        const firstSymbolId = layers.find((layer) => layer.type === "symbol")?.id;

        const withIds = {
          ...area,
          features: area.features.map((feature, index) => ({
            ...feature,
            id: index + 1,
          })),
        };

        map.addSource("area", {
          type: "geojson",
          data: withIds as never,
        });

        map.addLayer(
          {
            id: "area-fill",
            type: "fill",
            source: "area",
            paint: {
              "fill-color": "#5A3A2E",
              "fill-opacity": [
                "case",
                ["boolean", ["feature-state", "hover"], false],
                0.42,
                prefersReducedMotion() ? 0.2 : 0.0,
              ],
            },
          },
          firstSymbolId,
        );

        map.addLayer(
          {
            id: "area-outline",
            type: "line",
            source: "area",
            paint: {
              "line-color": "#5A3A2E",
              "line-width": ["case", ["boolean", ["feature-state", "hover"], false], 2, 0.9],
              "line-opacity": 0.55,
            },
          },
          firstSymbolId,
        );

        let activeId: number | null = null;
        map.on("mousemove", "area-fill", (event) => {
          if (!map) return;
          const feat = event.features?.[0];
          if (!feat) return;
          map.getCanvas().style.cursor = "pointer";
          const nextId = typeof feat.id === "number" ? feat.id : null;
          if (activeId !== null && activeId !== nextId) {
            map.setFeatureState({ source: "area", id: activeId }, { hover: false });
          }
          if (nextId !== null) {
            activeId = nextId;
            map.setFeatureState({ source: "area", id: nextId }, { hover: true });
          }
          const pin = feat.properties?.pincode;
          if (pin) setHoveredPin(String(pin));
        });

        map.on("mouseleave", "area-fill", () => {
          if (!map) return;
          map.getCanvas().style.cursor = "";
          if (activeId !== null) {
            map.setFeatureState({ source: "area", id: activeId }, { hover: false });
            activeId = null;
          }
          setHoveredPin(null);
        });

        if (prefersReducedMotion()) return;
        const started = performance.now();
        const draw = (now: number) => {
          if (cancelled || !map) return;
          if (!map.isStyleLoaded()) {
            frame = requestAnimationFrame(draw);
            return;
          }
          const t = Math.min(1, Math.max(0, (now - started) / 900));
          const eased = (1 - (1 - t) ** 3) * 0.2;
          map.setPaintProperty("area-fill", "fill-opacity", [
            "case",
            ["boolean", ["feature-state", "hover"], false],
            0.42,
            eased,
          ]);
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

  return (
    <div className="relative h-full min-h-[480px] w-full lg:min-h-[560px]">
      <div
        ref={node}
        style={{ filter: "var(--map-filter)" }}
        className="h-full min-h-[480px] w-full transition-[filter] duration-300 lg:min-h-[560px]"
      />
      <div className="pointer-events-none absolute top-4 left-4 right-16 z-10 w-fit max-w-[calc(100%-5rem)] border border-[var(--line)] bg-bone/95 px-3.5 py-2">
        <p className="label text-ink">
          {hoveredPin ? (
            <>
              <span className="text-cocoa">PIN {hoveredPin}</span>
              <span className="mx-2 text-mid">·</span>
              Doorstep pickup available
            </>
          ) : (
            <>
              <span className="mr-2 inline-block h-2.5 w-2.5 bg-cocoa/70 align-middle" />
              Bengaluru service zones · Hover to inspect
            </>
          )}
        </p>
      </div>
    </div>
  );
}
