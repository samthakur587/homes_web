"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, animate, motion, useMotionValue, useSpring } from "motion/react";
import { prices, site, type WorkImage } from "@/content/site";
import { cx } from "@/lib/utils";

function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function getReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getReducedMotionServerSnapshot() {
  return false;
}

function subscribeIsMobile(cb: () => void) {
  const mq = window.matchMedia("(max-width: 767px)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function getIsMobileSnapshot() {
  return window.matchMedia("(max-width: 767px)").matches;
}

function getIsMobileServerSnapshot() {
  return false;
}

type RackCategory = "all" | "classic" | "handwork";

type PieceMeta = {
  frontId: string;
  backId?: string;
  title: string;
  italic: string;
  category: "classic" | "handwork";
  note: string;
  cut: string;
  finish: string;
};

const CURATED_PIECES: PieceMeta[] = [
  {
    frontId: "work-01",
    backId: "work-02",
    title: "Sky Silk",
    italic: "Fringed Hem",
    category: "handwork",
    note: "Luminous ice-blue silk finished with hand-strung pearl droplets along the hem and sleeves, tied cleanly at the back.",
    cut: "Wide scoop neck · Tie back",
    finish: "Hand-beaded pearl trim · Double lined",
  },
  {
    frontId: "work-03",
    backId: "work-04",
    title: "Olive Silk",
    italic: "Deep Neckline",
    category: "classic",
    note: "Sculpted princess-seam olive blouse tailored with a deep front curve and an architectural open tie back.",
    cut: "Deep neckline · Open dori back",
    finish: "Double lined · Tassel tie finish",
  },
  {
    frontId: "work-05",
    backId: "work-06",
    title: "Marigold",
    italic: "Gold Zari",
    category: "handwork",
    note: "Vibrant marigold silk framed in circular gold zari motifs along the neckline, sleeves, and keyhole back with hanging beadwork.",
    cut: "Sweetheart front · Keyhole back",
    finish: "Hand zari embroidery · Beaded drop",
  },
  {
    frontId: "work-07",
    backId: "work-08",
    title: "Terracotta",
    italic: "Lattice Back",
    category: "handwork",
    note: "Structured corset-shaped hem with hand-braided criss-cross lattice ties and artisanal pom-pom drops down the back.",
    cut: "Pointed waist · Criss-cross back",
    finish: "Hand-finished lattice · Double lined",
  },
  {
    frontId: "work-09",
    title: "Emerald",
    italic: "Halter Cut",
    category: "classic",
    note: "Clean modern halter neckline cut to sit effortlessly on the collarbone with precision bust darts and concealed fastening.",
    cut: "Modern halter · Sculpted bust",
    finish: "Double lined · Invisible seam finish",
  },
  {
    frontId: "work-10",
    title: "Rani Magenta",
    italic: "Zari Scallop",
    category: "handwork",
    note: "Rich magenta silk edged with hand-crafted gold scallop embroidery around a poised, flattering neckline.",
    cut: "Classic elbow sleeve · Scalloped neck",
    finish: "Artisanal zari scallop · Double lined",
  },
  {
    frontId: "work-11",
    backId: "work-12",
    title: "Rani Silk",
    italic: "Sweetheart",
    category: "classic",
    note: "Timeless sweetheart silhouette balanced with clean tailoring lines and an understated deep-cut back.",
    cut: "Sweetheart neckline · Fitted sleeve",
    finish: "Double lined · Precision darting",
  },
  {
    frontId: "work-13",
    title: "Forest Green",
    italic: "Piped Neck",
    category: "classic",
    note: "Deep forest-green blouse elevated with fine hand-turned cord piping along the neck and sleeves for crisp structure.",
    cut: "Classic round neck · Short sleeve",
    finish: "Fine cord piping · Double lined",
  },
  {
    frontId: "work-14",
    title: "Forest Weave",
    italic: "Striped Cut",
    category: "classic",
    note: "Pattern-matched woven stripe blouse aligned meticulously across seams so every line drapes straight on the body.",
    cut: "Pattern-matched weave · Classic fit",
    finish: "Double lined · Clean hem facing",
  },
  {
    frontId: "work-15",
    backId: "work-16",
    title: "Champagne Gold",
    italic: "Scallop Hem",
    category: "handwork",
    note: "Woven pale-gold brocade cut with a boat neckline, elbow zari borders, and a crisp geometric scalloped waistline.",
    cut: "Boat neckline · Elbow sleeve",
    finish: "Scalloped hem · Zari sleeve border",
  },
  {
    frontId: "work-18",
    backId: "work-17",
    title: "Noir Silk",
    italic: "Square Bow",
    category: "classic",
    note: "Minimalist sleeveless black silk cut with wide architectural straps and a soft sculptural tie-bow back.",
    cut: "Sleeveless square neck · Tie back",
    finish: "Double lined · French-clean edges",
  },
  {
    frontId: "work-19",
    backId: "work-20",
    title: "Midnight Navy",
    italic: "Gold Scallop",
    category: "handwork",
    note: "Deep midnight-navy silk accented with delicate metallic gold trim and scalloped edge work for evening drape.",
    cut: "Classic neckline · Tailored fit",
    finish: "Gold edge trim · Scalloped hem",
  },
];

type RackPiece = PieceMeta & {
  index: number;
  frontSrc: string;
  backSrc?: string;
  frontAlt: string;
  backAlt?: string;
};

function toRackCutoutSrc(src: string): string {
  // Use our studio alpha-transparent cutouts for local work-XX garments so they hang cleanly on the Bone rack
  if (src.startsWith("/images/work-")) {
    return src.replace("/images/work-", "/images/rack/work-");
  }
  return src;
}

function formatInr(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}

export function WardrobeRack({ images }: { images: WorkImage[] }) {
  const [category, setCategory] = useState<RackCategory>("all");
  const [activeIndex, setActiveIndex] = useState(5); // Center on Rani Magenta / Marigold area at initial load
  const [flippedOnRack, setFlippedOnRack] = useState(false);
  const [inspectOpen, setInspectOpen] = useState(false);
  const [inspectBack, setInspectBack] = useState(false);
  const [selectedTier, setSelectedTier] = useState<0 | 1 | 2>(1);
  const reduced = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );
  const isMobile = useSyncExternalStore(
    subscribeIsMobile,
    getIsMobileSnapshot,
    getIsMobileServerSnapshot,
  );

  // GPU-composited motion values (zero React re-renders during drag or inspect tilt)
  const dragX = useMotionValue(0);
  const tiltRxRaw = useMotionValue(0);
  const tiltRyRaw = useMotionValue(0);
  const tiltRx = useSpring(tiltRxRaw, { stiffness: 180, damping: 24, mass: 0.7 });
  const tiltRy = useSpring(tiltRyRaw, { stiffness: 180, damping: 24, mass: 0.7 });

  const stageRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    active: boolean;
    pointerId: number | null;
    startX: number;
    startY: number;
    lastX: number;
    startTime: number;
    axis: "none" | "x" | "y";
    moved: boolean;
  }>({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    lastX: 0,
    startTime: 0,
    axis: "none",
    moved: false,
  });
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  const allPieces = useMemo<RackPiece[]>(() => {
    const byId = new Map(images.map((img) => [img.id, img]));
    const curated: RackPiece[] = [];
    CURATED_PIECES.forEach((meta, idx) => {
      const front = byId.get(meta.frontId);
      if (!front) return;
      const back = meta.backId ? byId.get(meta.backId) : undefined;
      curated.push({
        ...meta,
        index: idx + 1,
        frontSrc: toRackCutoutSrc(front.src),
        backSrc: back ? toRackCutoutSrc(back.src) : undefined,
        frontAlt: front.alt,
        backAlt: back?.alt,
      });
    });

    if (curated.length > 0) return curated;

    // Fallback if Sanity supplies completely custom IDs
    return images.slice(0, 12).map((img, idx) => ({
      frontId: img.id,
      title: `Atelier Piece`,
      italic: String(idx + 1).padStart(2, "0"),
      category: img.tags.includes("handwork") ? "handwork" : "classic",
      note: img.alt,
      cut: "Custom measured at home",
      finish: "Double lined · 1 free alteration",
      index: idx + 1,
      frontSrc: toRackCutoutSrc(img.src),
      frontAlt: img.alt,
    }));
  }, [images]);

  const visiblePieces = useMemo(() => {
    if (category === "all") return allPieces;
    return allPieces.filter((p) => p.category === category);
  }, [allPieces, category]);

  const safeActiveIndex = Math.min(activeIndex, Math.max(0, visiblePieces.length - 1));
  const activePiece = visiblePieces[safeActiveIndex] ?? allPieces[0];

  const selectPiece = useCallback((next: number) => {
    setActiveIndex(next);
    setFlippedOnRack(false);
    setInspectBack(false);
  }, []);

  const stepPiece = useCallback(
    (delta: -1 | 1) => {
      setActiveIndex((cur) => {
        const len = visiblePieces.length;
        if (len === 0) return 0;
        return (cur + delta + len) % len;
      });
      setFlippedOnRack(false);
      setInspectBack(false);
    },
    [visiblePieces.length],
  );

  // Sync default tailoring tier when opening inspect modal
  const openInspector = useCallback(
    (piece: RackPiece) => {
      openerRef.current = document.activeElement as HTMLElement | null;
      setSelectedTier(piece.category === "handwork" ? 2 : 1);
      setInspectBack(flippedOnRack && Boolean(piece.backSrc));
      setInspectOpen(true);
    },
    [flippedOnRack],
  );

  const closeInspector = useCallback(() => {
    setInspectOpen(false);
    window.requestAnimationFrame(() => openerRef.current?.focus());
  }, []);

  // Pre-decode rack front & back cutouts lazily in the background so phone swipes & flips never hang on image decode
  useEffect(() => {
    const el = stageRef.current;
    if (!el || allPieces.length === 0) return;

    let cancelled = false;
    let warmed = false;

    const warmDecode = () => {
      if (warmed || cancelled) return;
      warmed = true;
      const srcs: string[] = [];
      for (const p of allPieces) {
        srcs.push(p.frontSrc);
        if (p.backSrc) srcs.push(p.backSrc);
      }
      // Stagger decode gently in small batches so initial page paint stays untouched
      let i = 0;
      const nextBatch = () => {
        if (cancelled || i >= srcs.length) return;
        const batch = srcs.slice(i, i + 4);
        i += 4;
        batch.forEach((src) => {
          const img = new window.Image();
          img.decoding = "async";
          img.src = src;
          img.decode?.().catch(() => {});
        });
        if (i < srcs.length) {
          window.setTimeout(nextBatch, 140);
        }
      };
      nextBatch();
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          warmDecode();
          observer.disconnect();
        }
      },
      { rootMargin: "420px 0px" },
    );
    observer.observe(el);

    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [allPieces]);

  // Lock body scroll & keyboard navigation when Inspector modal is open
  useEffect(() => {
    if (!inspectOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeInspector();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        stepPiece(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        stepPiece(-1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [closeInspector, inspectOpen, stepPiece]);

  // Smooth horizontal drag / touch swipe along the clothing rack with axis lock + real-time thumb follow
  const resetDragX = useCallback(() => {
    animate(dragX, 0, {
      type: "spring",
      stiffness: 320,
      damping: 30,
      mass: 0.7,
    });
  }, [dragX]);

  const onStagePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    dragRef.current = {
      active: true,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      startTime: performance.now(),
      axis: "none",
      moved: false,
    };
  };

  const onStagePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d.active) return;

    const dx = event.clientX - d.startX;
    const dy = event.clientY - d.startY;

    // Lock intent axis cleanly so vertical page scrolling on phones never fights horizontal rack swipes
    if (d.axis === "none") {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx) * 1.1) {
        d.axis = "y";
        d.active = false;
        resetDragX();
        return;
      }
      if (Math.abs(dx) > 8 && Math.abs(dx) >= Math.abs(dy)) {
        d.axis = "x";
        d.moved = true;
        if (d.pointerId !== null) {
          try {
            event.currentTarget.setPointerCapture(d.pointerId);
          } catch {
            // Ignore capture errors on synthetic pointers
          }
        }
      } else {
        return;
      }
    }

    if (d.axis !== "x") return;

    d.lastX = event.clientX;
    const stepThreshold = isMobile ? 52 : 68;

    // Smooth continuous stepping if user drags across multiple hangers in one fluid sweep
    if (Math.abs(dx) >= stepThreshold) {
      d.startX = event.clientX;
      d.startTime = performance.now();
      stepPiece(dx < 0 ? 1 : -1);
      dragX.set(0);
    } else if (!reduced) {
      // Subtle damped thumb-follow feedback before crossing the step threshold
      dragX.set(dx * 0.42);
    }
  };

  const finishDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d.active) return;

    if (d.axis === "x") {
      const dx = event.clientX - d.startX;
      const elapsed = Math.max(1, performance.now() - d.startTime);
      const velocity = Math.abs(dx) / elapsed; // px/ms
      // Fast flick or medium swipe commits cleanly even below full drag threshold
      if (Math.abs(dx) >= 28 || (Math.abs(dx) >= 16 && velocity > 0.35)) {
        stepPiece(dx < 0 ? 1 : -1);
      }
    }

    if (d.pointerId !== null && event.currentTarget.hasPointerCapture?.(d.pointerId)) {
      try {
        event.currentTarget.releasePointerCapture(d.pointerId);
      } catch {
        // Ignore release errors
      }
    }

    d.active = false;
    d.pointerId = null;
    d.axis = "none";
    resetDragX();

    window.setTimeout(() => {
      dragRef.current.moved = false;
    }, 60);
  };

  const handleBookStyle = () => {
    setInspectOpen(false);
    window.setTimeout(() => {
      const bookEl = document.querySelector("#book");
      bookEl?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    }, 80);
  };

  const tailoringTiers = [
    { label: "Non-padded", price: prices[0] },
    { label: "Padded", price: prices[1] },
    { label: "Handwork", price: prices[2] },
  ] as const;

  const activeTierObj = tailoringTiers[selectedTier];
  const piecePrice =
    activePiece?.category === "handwork"
      ? `${prices[2].prefix} ${formatInr(prices[2].amount)}`
      : `From ${formatInr(prices[0].amount)}`;

  if (!activePiece) return null;

  const classicCount = allPieces.filter((p) => p.category === "classic").length;
  const handworkCount = allPieces.filter((p) => p.category === "handwork").length;

  return (
    <section
      id="work"
      aria-labelledby="work-title"
      className="relative overflow-x-clip border-t border-[var(--line-soft)] bg-bone"
    >
      {/* Centered Editorial Atelier Header */}
      <div className="mx-auto max-w-[var(--max)] px-[var(--gutter)] pt-14 text-center md:pt-16">
        <p className="label text-mid">
          <span className="text-cocoa">03</span>
          <span className="mx-3">—</span>
          The atelier rack · {allPieces.length} bespoke pieces
        </p>
        <h2 id="work-title" className="display mt-3 text-section text-ink">
          Our <span className="serif">work.</span>
        </h2>
        <p className="mx-auto mt-2.5 max-w-[44ch] text-[0.9rem] text-ink-soft">
          Browse the hanging archive. Select any garment to swing it forward, flip its back, or inspect the cut.
        </p>
      </div>

      {/* The 3D Standing Atelier Wardrobe Stage */}
      <div className="relative mt-6 md:mt-8">
        {/* Studio architectural floor backdrop starting in the lower third */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[125px] border-t border-[var(--line-soft)] bg-bone-deep/75 md:h-[145px]"
      />

        <div
          ref={stageRef}
          role="region"
          aria-label="Interactive hanging garment rack"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") {
              e.preventDefault();
              stepPiece(1);
            } else if (e.key === "ArrowLeft") {
              e.preventDefault();
              stepPiece(-1);
            } else if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              openInspector(activePiece);
            }
          }}
          onPointerDown={onStagePointerDown}
          onPointerMove={onStagePointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          data-avoid-butterfly="true"
          className="relative mx-auto h-[340px] max-w-[1380px] cursor-grab touch-pan-y select-none px-4 active:cursor-grabbing sm:h-[385px] md:h-[420px] lg:h-[445px]"
        >
          {/* Architectural Metal & Brass Standing Garment Rack Frame */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 top-[32px] bottom-[22px] md:inset-x-12 md:top-[36px] md:bottom-[26px]"
          >
            {/* Top Horizontal Rack Rail Bar */}
            <div className="relative z-10 h-[6px] w-full border-y border-ink/40 bg-[var(--rack-bar)] transition-colors duration-300">
              {/* Left & right end-caps */}
              <span className="absolute -top-[2px] -left-2 h-[10px] w-[10px] border border-ink bg-ink" />
              <span className="absolute -top-[2px] -right-2 h-[10px] w-[10px] border border-ink bg-ink" />
            </div>

            {/* Left Standing Steel Upright + Minimal Easel Base */}
            <div className="absolute top-[5px] bottom-0 left-[3%] w-[3px] bg-ink/85 md:left-[4%]">
              <span className="absolute -bottom-[1px] -left-[20px] h-[2px] w-[42px] bg-ink" />
              <span className="absolute bottom-0 -left-[12px] h-[26px] w-[2px] origin-bottom rotate-[18deg] bg-ink/70" />
              <span className="absolute bottom-0 left-[12px] h-[26px] w-[2px] origin-bottom -rotate-[18deg] bg-ink/70" />
            </div>

            {/* Right Standing Steel Upright + Minimal Easel Base */}
            <div className="absolute top-[5px] right-[3%] bottom-0 w-[3px] bg-ink/85 md:right-[4%]">
              <span className="absolute -bottom-[1px] -left-[20px] h-[2px] w-[42px] bg-ink" />
              <span className="absolute bottom-0 -left-[12px] h-[26px] w-[2px] origin-bottom rotate-[18deg] bg-ink/70" />
              <span className="absolute bottom-0 left-[12px] h-[26px] w-[2px] origin-bottom -rotate-[18deg] bg-ink/70" />
            </div>
          </div>

          {/* 3D Perspective Hanging Garments Layer (GPU-composited drag follow) */}
          <motion.div
            className="relative mx-auto h-full w-full"
            style={{
              x: dragX,
              perspective: isMobile ? "1100px" : "1500px",
            }}
          >
            {visiblePieces.map((piece, idx) => {
              const offset = idx - safeActiveIndex;
              const abs = Math.abs(offset);
              const isActive = offset === 0;

              // Tighter render window on phones keeps GPU memory low and eliminates mobile stutter
              const maxWindow = isMobile ? 2 : 5;
              if (abs > maxWindow) return null;

              // Spacing geometry: wide showcase breathing room around active center piece, tighter along flanking rail
              const sign = Math.sign(offset);
              const xOffset = isActive
                ? 0
                : isMobile
                  ? sign * (132 + (abs - 1) * 90)
                  : sign * (158 + (abs - 1) * 74);
              const rotateY = isActive ? 0 : sign * (isMobile ? -38 : -56);
              const scale = isActive
                ? isMobile
                  ? 1.12
                  : 1.16
                : Math.max(0.76, 0.88 - (abs - 1) * 0.025);
              const zIndex = 30 - abs;
              const opacity = isActive
                ? 1
                : isMobile && abs > 1
                  ? 0
                  : Math.max(0.58, 0.88 - (abs - 1) * 0.08);

              const showBackImage = isActive && flippedOnRack && Boolean(piece.backSrc);
              const imgSrc = showBackImage ? (piece.backSrc ?? piece.frontSrc) : piece.frontSrc;

              return (
                <motion.button
                  key={piece.frontId}
                  type="button"
                  aria-label={
                    isActive
                      ? `Inspect ${piece.title} ${piece.italic}`
                      : `Select ${piece.title} ${piece.italic}`
                  }
                  aria-pressed={isActive}
                  onClick={() => {
                    if (dragRef.current.moved) return;
                    if (isActive) {
                      openInspector(piece);
                    } else {
                      selectPiece(idx);
                    }
                  }}
                  initial={false}
                  animate={{
                    x: xOffset,
                    rotateY,
                    scale,
                    opacity,
                  }}
                  whileHover={
                    reduced || isMobile
                      ? undefined
                      : isActive
                        ? { scale: 1.2, y: -3 }
                        : {
                            rotateY: sign * -30,
                            scale: scale + 0.06,
                            opacity: 1,
                          }
                  }
                  transition={
                    reduced
                      ? { duration: 0.05 }
                      : {
                          type: "spring",
                          stiffness: 230,
                          damping: 28,
                          mass: 0.78,
                        }
                  }
                  style={{
                    transformOrigin: "50% 4%",
                    zIndex,
                    willChange: abs <= 2 ? "transform, opacity" : "auto",
                  }}
                  className={cx(
                    "group absolute top-[24px] left-1/2 -ml-[128px] w-[256px] cursor-pointer focus-visible:outline-2 focus-visible:outline-cocoa sm:-ml-[145px] sm:w-[290px] md:top-[26px] md:-ml-[165px] md:w-[330px] lg:-ml-[180px] lg:w-[360px]",
                    isMobile && abs > 1 ? "pointer-events-none" : "pointer-events-auto",
                  )}
                >
                  <div className="relative aspect-square w-full">
                    <Image
                      src={imgSrc}
                      alt={showBackImage ? (piece.backAlt ?? piece.frontAlt) : piece.frontAlt}
                      fill
                      sizes="(min-width: 1024px) 390px, 280px"
                      draggable={false}
                      decoding="async"
                      priority={abs <= 2}
                      className="object-contain object-top"
                    />
                  </div>
                </motion.button>
              );
            })}
          </motion.div>
        </div>
      </div>

      {/* Centered Active Garment Readout & Actions (Reference Style) */}
      <div className="bg-bone-deep/75 px-[var(--gutter)] pt-1 pb-7 text-center">
        <div className="mx-auto max-w-[var(--max)]">
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
            <span className="label text-cocoa">
              {String(activePiece.index).padStart(2, "0")}
            </span>
            <span className="text-[0.95rem] font-medium text-ink">
              {activePiece.title} <span className="serif font-normal">{activePiece.italic}</span>
            </span>
            <span className="text-mid">·</span>
            <span className="price label text-ink">{piecePrice}</span>
            {activePiece.backSrc ? (
              <>
                <span className="text-mid">·</span>
                <span className="label text-mid">
                  {flippedOnRack ? "Back view" : "Front + Back"}
                </span>
              </>
            ) : null}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => openInspector(activePiece)}
              className="label inline-flex h-11 items-center gap-3 bg-ink px-6 text-bone transition-colors duration-200 hover:bg-cocoa"
            >
              <span>Inspect piece</span>
              <span aria-hidden="true">+</span>
            </button>

            {activePiece.backSrc ? (
              <button
                type="button"
                onClick={() => setFlippedOnRack((prev) => !prev)}
                className="label inline-flex h-11 items-center gap-2 border border-[var(--line)] bg-bone px-5 text-ink transition-colors duration-200 hover:border-cocoa hover:bg-cocoa hover:text-bone"
              >
                <span aria-hidden="true">↻</span>
                <span>{flippedOnRack ? "Show front" : "Flip back"}</span>
              </button>
            ) : (
              <Link
                href="/gallery"
                className="label inline-flex h-11 items-center gap-2 border border-[var(--line)] bg-bone px-5 text-ink transition-colors duration-200 hover:border-cocoa hover:bg-cocoa hover:text-bone"
              >
                <span>All twenty</span>
                <span aria-hidden="true">→</span>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Architectural Bottom Control Rail (Filter Tabs · Numbered Rack Strip · Step Arrows) */}
      <div className="border-t border-[var(--line-soft)] bg-bone px-[var(--gutter)] py-4">
        <div className="mx-auto flex max-w-[var(--max)] flex-wrap items-center justify-between gap-4 pr-14 sm:pr-0">
          {/* Category Filter Tabs */}
          <div className="flex items-center gap-1" role="group" aria-label="Filter rack pieces">
            {(
              [
                { id: "all", label: `All (${allPieces.length})` },
                { id: "classic", label: `Classic (${classicCount})` },
                { id: "handwork", label: `Handwork (${handworkCount})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                aria-pressed={category === tab.id}
                onClick={() => {
                  setCategory(tab.id);
                  setActiveIndex(0);
                  setFlippedOnRack(false);
                }}
                className={cx(
                  "label border px-3 py-2 transition-colors",
                  category === tab.id
                    ? "border-ink bg-ink text-bone"
                    : "border-transparent text-mid hover:border-ink/40 hover:text-ink",
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Numbered Index Selector Strip */}
          <div className="flex flex-wrap items-center justify-center gap-1" role="tablist" aria-label="Select garment number">
            {visiblePieces.map((piece, idx) => {
              const selected = idx === safeActiveIndex;
              return (
                <button
                  key={piece.frontId}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => selectPiece(idx)}
                  className={cx(
                    "price label grid h-8 w-8 place-items-center border transition-colors",
                    selected
                      ? "border-cocoa bg-cocoa text-bone"
                      : "border-transparent text-mid hover:border-ink/30 hover:text-ink",
                  )}
                >
                  {String(piece.index).padStart(2, "0")}
                </button>
              );
            })}
          </div>

          {/* Step Controls + Full Archive Link */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Previous garment on rack"
              onClick={() => stepPiece(-1)}
              className="label grid h-9 w-9 place-items-center border border-[var(--line)] bg-bone text-ink transition-colors hover:border-cocoa hover:bg-cocoa hover:text-bone"
            >
              ←
            </button>
            <button
              type="button"
              aria-label="Next garment on rack"
              onClick={() => stepPiece(1)}
              className="label grid h-9 w-9 place-items-center border border-[var(--line)] bg-bone text-ink transition-colors hover:border-cocoa hover:bg-cocoa hover:text-bone"
            >
              →
            </button>
            <Link
              href="/gallery"
              className="label ml-2 hidden text-mid hover:text-ink xl:inline-block"
            >
              Archive →
            </Link>
          </div>
        </div>
      </div>

      {/* Inspect Piece Atelier Overlay (Reference Screenshot 2) */}
      <AnimatePresence>
        {inspectOpen ? (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="inspect-piece-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0.05 : 0.28 }}
            className="fixed inset-0 z-[100] flex flex-col justify-between overflow-y-auto bg-bone/92 backdrop-blur-md"
            onClick={(e) => {
              if (e.target === e.currentTarget) closeInspector();
            }}
          >
            {/* Top Modal Bar */}
            <div className="mx-auto flex w-full max-w-[var(--max)] items-center justify-between px-[var(--gutter)] pt-6">
              <p className="label text-mid">
                <span className="text-cocoa">
                  {String(activePiece.index).padStart(2, "0")} / {String(allPieces.length).padStart(2, "0")}
                </span>
                <span className="mx-3">—</span>
                Atelier inspection
              </p>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={closeInspector}
                className="label inline-flex h-10 items-center gap-2 border border-[var(--line)] bg-bone px-4 text-ink transition-colors hover:bg-ink hover:text-bone"
              >
                <span>Close</span>
                <span aria-hidden="true">×</span>
              </button>
            </div>

            {/* Main Split Stage: Hanging Garment Left · Atelier Spec Card Right */}
            <div className="mx-auto my-auto grid w-full max-w-[var(--max)] grid-cols-4 items-center gap-8 px-[var(--gutter)] py-8 md:grid-cols-8 lg:grid-cols-12">
              {/* Left: Interactive Garment Stage */}
              <div className="relative col-span-4 flex flex-col items-center justify-center md:col-span-4 lg:col-span-7">
                <div className="relative flex w-full items-center justify-center">
                  <button
                    type="button"
                    aria-label="Previous piece"
                    onClick={() => stepPiece(-1)}
                    className="label z-10 grid h-10 w-10 shrink-0 place-items-center border border-[var(--line)] bg-bone text-ink transition-colors hover:border-cocoa hover:bg-cocoa hover:text-bone"
                  >
                    ←
                  </button>

                  <motion.div
                    key={`${activePiece.frontId}-${inspectBack ? "back" : "front"}`}
                    initial={reduced ? undefined : { opacity: 0, scale: 0.94, rotateY: inspectBack ? -18 : 18 }}
                    animate={{
                      opacity: 1,
                      scale: 1,
                      rotateY: 0,
                    }}
                    transition={
                      reduced
                        ? { duration: 0.05 }
                        : { type: "spring", stiffness: 210, damping: 24, mass: 0.8 }
                    }
                    style={{ perspective: "1200px" }}
                    className="relative mx-auto aspect-square w-full max-w-[440px]"
                  >
                    <motion.div
                      onPointerMove={(e) => {
                        if (reduced || e.pointerType !== "mouse") return;
                        const rect = e.currentTarget.getBoundingClientRect();
                        const nx = (e.clientX - rect.left) / rect.width - 0.5;
                        const ny = (e.clientY - rect.top) / rect.height - 0.5;
                        tiltRxRaw.set(-ny * 10);
                        tiltRyRaw.set(nx * 14);
                      }}
                      onPointerLeave={() => {
                        tiltRxRaw.set(0);
                        tiltRyRaw.set(0);
                      }}
                      style={{
                        rotateX: reduced ? 0 : tiltRx,
                        rotateY: reduced ? 0 : tiltRy,
                      }}
                      className="relative h-full w-full"
                    >
                      <Image
                        src={inspectBack && activePiece.backSrc ? activePiece.backSrc : activePiece.frontSrc}
                        alt={inspectBack && activePiece.backAlt ? activePiece.backAlt : activePiece.frontAlt}
                        fill
                        sizes="(min-width: 1024px) 440px, 85vw"
                        decoding="async"
                        className="object-contain"
                      />
                    </motion.div>
                  </motion.div>

                  <button
                    type="button"
                    aria-label="Next piece"
                    onClick={() => stepPiece(1)}
                    className="label z-10 grid h-10 w-10 shrink-0 place-items-center border border-[var(--line)] bg-bone text-ink transition-colors hover:border-cocoa hover:bg-cocoa hover:text-bone"
                  >
                    →
                  </button>
                </div>

                {/* Front / Back View Switcher */}
                {activePiece.backSrc ? (
                  <div className="mt-4 flex items-center gap-2">
                    <button
                      type="button"
                      aria-pressed={!inspectBack}
                      onClick={() => setInspectBack(false)}
                      className={cx(
                        "label border px-4 py-2 transition-colors",
                        !inspectBack
                          ? "border-ink bg-ink text-bone"
                          : "border-[var(--line)] bg-bone text-ink hover:border-cocoa",
                      )}
                    >
                      Front view
                    </button>
                    <button
                      type="button"
                      aria-pressed={inspectBack}
                      onClick={() => setInspectBack(true)}
                      className={cx(
                        "label border px-4 py-2 transition-colors",
                        inspectBack
                          ? "border-ink bg-ink text-bone"
                          : "border-[var(--line)] bg-bone text-ink hover:border-cocoa",
                      )}
                    >
                      Back view ↻
                    </button>
                  </div>
                ) : null}
              </div>

              {/* Right: Editorial Atelier Specification Card */}
              <motion.div
                initial={reduced ? undefined : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduced ? 0.05 : 0.35 }}
                className="col-span-4 border border-[var(--line)] bg-bone-deep/45 p-6 sm:p-8 md:col-span-4 lg:col-span-5"
              >
                <div className="flex items-center justify-between gap-4">
                  <p className="label text-mid">
                    <span className="text-cocoa">NO. {String(activePiece.index).padStart(2, "0")}</span>
                    <span className="mx-2">·</span>
                    {activePiece.category === "handwork" ? "Handwork blouse" : "Classic blouse"}
                  </p>
                  <p className="price label text-cocoa">
                    {activeTierObj.price.prefix ? `${activeTierObj.price.prefix} ` : ""}
                    {formatInr(activeTierObj.price.amount)}
                  </p>
                </div>

                <h3 id="inspect-piece-title" className="display mt-4 text-title text-ink">
                  {activePiece.title} <span className="serif">{activePiece.italic}</span>
                </h3>

                <p className="mt-4 text-[0.95rem] leading-relaxed text-ink-soft">
                  {activePiece.note}
                </p>

                <div className="mt-6 grid grid-cols-2 gap-4 border-y border-[var(--line-soft)] py-4">
                  <div>
                    <p className="label text-mid">Silhouette &amp; Cut</p>
                    <p className="mt-1.5 text-[0.875rem] text-ink">{activePiece.cut}</p>
                  </div>
                  <div>
                    <p className="label text-mid">Craft &amp; Finish</p>
                    <p className="mt-1.5 text-[0.875rem] text-ink">{activePiece.finish}</p>
                  </div>
                </div>

                {/* Tailoring Option Selector */}
                <div className="mt-6">
                  <div className="flex items-baseline justify-between">
                    <p className="label text-mid">Tailoring option</p>
                    <p className="label text-mid">Custom measured at home</p>
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {tailoringTiers.map((tier, idx) => (
                      <button
                        key={tier.label}
                        type="button"
                        aria-pressed={selectedTier === idx}
                        onClick={() => setSelectedTier(idx as 0 | 1 | 2)}
                        className={cx(
                          "label border px-2 py-2.5 text-center transition-colors",
                          selectedTier === idx
                            ? "border-ink bg-ink text-bone"
                            : "border-ink/35 bg-bone text-ink hover:border-ink",
                        )}
                      >
                        {tier.label}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleBookStyle}
                  className="label mt-6 flex h-12 w-full items-center justify-between border border-ink bg-cocoa px-5 text-bone transition-colors hover:bg-ink"
                >
                  <span>Book this style · Doorstep pickup</span>
                  <span className="price">
                    {formatInr(activeTierObj.price.amount)}
                    {activeTierObj.price.prefix ? "+" : ""} →
                  </span>
                </button>

                <div className="mt-4 flex items-center justify-between text-[0.8rem] text-mid">
                  <span>Pickup, delivery &amp; 1 alteration included.</span>
                  <a
                    href={site.whatsapp}
                    target="_blank"
                    rel="noreferrer"
                    className="label text-ink underline underline-offset-4 hover:text-cocoa"
                  >
                    WhatsApp
                  </a>
                </div>
              </motion.div>
            </div>

            <div className="pb-6 text-center">
              <p className="label text-mid">Use ← / → to browse · Esc to close</p>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}
