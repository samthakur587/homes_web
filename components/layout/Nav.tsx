"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { startScroll, stopScroll } from "@/lib/animations/lenis";
import { cx } from "@/lib/utils";

const links = [
  { href: "/#services", label: "Services & Pricing" },
  { href: "/story", label: "Our Story" },
  { href: "/#book", label: "Book Now" },
];

export function Nav() {
  const pathname = usePathname();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath === pathname;
  const panel = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    stopScroll();
    const root = panel.current;
    const previously = document.activeElement as HTMLElement | null;
    const focusable = root?.querySelectorAll<HTMLElement>("a, button");
    focusable?.[0]?.focus();

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenPath(null);
        return;
      }
      if (event.key !== "Tab" || !focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    const trigger = button.current;
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      startScroll();
      previously?.focus();
      trigger?.focus();
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-40 bg-bone">
      <div className="mx-auto flex h-[var(--header-h)] max-w-[var(--max)] items-center justify-between px-[var(--gutter)]">
        <Link
          href="/"
          aria-label="cocoa comes home"
          className="inline-flex items-center"
          data-cursor="view"
        >
          <BrandLogo size="md" />
        </Link>
        <nav className="hidden items-center gap-8 md:flex" aria-label="Primary">
          {links.map((link) => {
            const current = link.href === "/story" && pathname === "/story";
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={current ? "page" : undefined}
                className={cx("label text-mid hover:text-ink", current && "text-ink")}
                data-cursor="book"
              >
                {link.label}
              </Link>
            );
          })}
          <ThemeToggle />
        </nav>
        <div className="flex items-center gap-4 md:hidden">
          <ThemeToggle />
          <button
            ref={button}
            type="button"
            className="label"
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpenPath(pathname)}
          >
            Menu
          </button>
        </div>
      </div>
      {open ? (
        <div
          ref={panel}
          id="site-menu"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          className="fixed inset-0 z-50 flex flex-col bg-bone md:hidden"
        >
          <div className="flex h-[var(--header-h)] items-center justify-between border-b border-[var(--line-soft)] px-[var(--gutter)]">
            <p id={titleId} className="inline-flex items-center">
              <BrandLogo size="sm" />
            </p>
            <button type="button" className="label" onClick={() => setOpenPath(null)}>
              Close
            </button>
          </div>
          <nav className="flex flex-1 flex-col" aria-label="Mobile">
            {links.map((link, index) => (
              <Link
                key={link.href}
                href={link.href}
                className="display flex items-end justify-between border-b border-[var(--line-soft)] px-[var(--gutter)] py-8 text-section"
                onClick={() => setOpenPath(null)}
              >
                <span>{link.label}</span>
                <span className="label mb-2 text-cocoa">0{index + 1}</span>
              </Link>
            ))}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
