"use client";

import Link from "next/link";
import { cx, prefersReducedMotion } from "@/lib/utils";

export function Button({
  href,
  children,
  type = "button",
  onClick,
  magnetic = true,
  disabled = false,
}: {
  href?: string;
  children: string;
  type?: "button" | "submit";
  onClick?: () => void;
  magnetic?: boolean;
  disabled?: boolean;
}) {
  function move(event: React.PointerEvent) {
    if (!magnetic || event.pointerType !== "mouse" || prefersReducedMotion()) return;
    const node = event.currentTarget as HTMLElement;
    const box = node.getBoundingClientRect();
    const dx = Math.max(-8, Math.min(8, (event.clientX - (box.left + box.width / 2)) * 0.25));
    const dy = Math.max(-8, Math.min(8, (event.clientY - (box.top + box.height / 2)) * 0.25));
    node.style.transform = `translate(${dx}px, ${dy}px)`;
  }

  function leave(event: React.PointerEvent) {
    (event.currentTarget as HTMLElement).style.transform = "";
  }

  const className = cx(
    "group relative inline-grid h-12 min-w-40 place-items-center overflow-hidden border border-ink bg-ink px-6 text-bone",
    "transition-colors duration-300 hover:border-cocoa hover:bg-cocoa",
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-cocoa",
  );

  const label = (
    <>
      <span className="btn-swap absolute inset-0 grid place-items-center transition-transform duration-300 ease-[cubic-bezier(0.77,0,0.18,1)] group-hover:-translate-y-full">
        {children}
      </span>
      <span
        aria-hidden
        className="btn-swap absolute inset-0 grid place-items-center translate-y-full transition-transform duration-300 ease-[cubic-bezier(0.77,0,0.18,1)] group-hover:translate-y-0"
      >
        {children}
      </span>
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        data-cursor="book"
        className={cx(className, "label")}
        onPointerMove={move}
        onPointerLeave={leave}
      >
        {label}
      </Link>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      data-cursor="book"
      className={cx(className, "label")}
      onPointerMove={move}
      onPointerLeave={leave}
    >
      {label}
    </button>
  );
}
