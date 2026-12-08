"use client";

import Image from "next/image";
import { useLayoutEffect, useRef } from "react";
import { FabricShader } from "@/components/sections/FabricShader";
import { gsap, registerGsap } from "@/lib/animations/gsap";
import { prefersReducedMotion } from "@/lib/utils";

export function HeroFrame({
  src,
  alt,
  width,
  height,
  blur,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  blur: string;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const frameNode = frame.current;
    const photoNode = photo.current;
    if (!frameNode || !photoNode || prefersReducedMotion()) return;
    registerGsap();
    const hold = frameNode.closest("[data-hero]");
    const drift = gsap.fromTo(
      photoNode,
      { yPercent: 0, scale: 1 },
      {
        yPercent: -6,
        scale: 1.08,
        ease: "none",
        transformOrigin: "center center",
        scrollTrigger: {
          trigger: hold ?? frameNode,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
        },
      },
    );
    return () => {
      drift.scrollTrigger?.kill();
      drift.kill();
    };
  }, []);

  return (
    <div ref={frame} className="frame-media grain h-full overflow-hidden">
      <div ref={photo} className="h-full w-full">
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          priority
          placeholder="blur"
          blurDataURL={blur}
          sizes="100vw"
          className="h-full w-full object-cover"
        />
      </div>
      <FabricShader />
    </div>
  );
}
