import Image from "next/image";
import { cx } from "@/lib/utils";

type BrandLogoProps = {
  size?: "sm" | "md" | "lg";
  inverted?: boolean;
  className?: string;
};

const SIZES = {
  sm: {
    icon: "h-7 w-auto",
    text: "text-[1.15rem]",
    gap: "gap-2.5",
  },
  md: {
    icon: "h-9 w-auto",
    text: "text-[1.28rem] sm:text-[1.4rem]",
    gap: "gap-3",
  },
  lg: {
    icon: "h-12 w-auto",
    text: "text-[1.75rem] sm:text-[2rem]",
    gap: "gap-3.5",
  },
} as const;

export function BrandLogo({ size = "md", inverted = false, className }: BrandLogoProps) {
  const s = SIZES[size];

  return (
    <span className={cx("inline-flex items-center leading-none select-none", s.gap, className)}>
      <Image
        src="/images/logo-mannequin.png"
        alt=""
        aria-hidden="true"
        width={21}
        height={46}
        priority={size === "md"}
        unoptimized
        className={cx(
          "shrink-0 object-contain transition-[filter] duration-300",
          s.icon,
          inverted && "invert brightness-95",
        )}
      />
      <span
        className={cx(
          "font-normal tracking-[-0.025em] lowercase whitespace-nowrap",
          s.text,
          inverted ? "text-[var(--footer-fg)]" : "text-ink",
        )}
      >
        <span>coco</span>
        <span className={inverted ? "text-[var(--footer-muted)] opacity-70" : "text-mid opacity-65"}>
          a
        </span>
        <span className={inverted ? "text-[var(--footer-fg)]/80" : "text-ink/75"}>
          {" "}
          comes home
        </span>
      </span>
    </span>
  );
}
