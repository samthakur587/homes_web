"use client";

import { useCallback, useSyncExternalStore } from "react";

export type SiteTheme = "noir" | "cocoa";

const STORAGE_KEY = "cch_theme";
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) cb();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot(): SiteTheme {
  return document.documentElement.dataset.theme === "cocoa" ? "cocoa" : "noir";
}

function getServerSnapshot(): SiteTheme {
  return "noir";
}

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const isNoir = theme === "noir";

  const toggle = useCallback(() => {
    const next: SiteTheme = isNoir ? "cocoa" : "noir";
    if (next === "cocoa") {
      document.documentElement.dataset.theme = "cocoa";
    } else {
      delete document.documentElement.dataset.theme;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage failures in private browsing
    }
    notify();
  }, [isNoir]);

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isNoir ? "Switch to Bone & Cocoa theme" : "Switch to White & Black theme"}
      title={isNoir ? "Switch to Bone & Cocoa" : "Switch to White & Black"}
      className="label inline-flex h-8 items-center gap-2 border border-[var(--line)] bg-bone px-2.5 text-ink transition-colors duration-200 hover:border-ink"
    >
      <span
        aria-hidden="true"
        className="inline-flex h-3 w-3 shrink-0 overflow-hidden border border-ink/30"
      >
        <span
          className="h-full w-1/2"
          style={{ backgroundColor: isNoir ? "#ffffff" : "#f2efe9" }}
        />
        <span
          className="h-full w-1/2"
          style={{ backgroundColor: isNoir ? "#0a0a0a" : "#5a3a2e" }}
        />
      </span>
      <span>{isNoir ? "B&W" : "Cocoa"}</span>
    </button>
  );
}
