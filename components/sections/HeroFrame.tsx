"use client";

import Image from "next/image";
import { FabricShader } from "@/components/sections/FabricShader";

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
  return (
    <div className="frame-media grain h-full overflow-hidden">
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
      <FabricShader src={src} imageWidth={width} imageHeight={height} />
    </div>
  );
}
