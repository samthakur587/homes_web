"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { cx } from "@/lib/utils";

export type CookieConsentState = {
  essential: true;
  analytics: boolean;
  updatedAt: string;
};

const STORAGE_KEY = "cch_cookie_consent";
const OPEN_SETTINGS_EVENT = "cch:open-cookie-settings";
const listeners = new Set<() => void>();

let cachedRaw: string | null | undefined;
let cachedParsed: CookieConsentState | null = null;

function notify() {
  cachedRaw = undefined;
  listeners.forEach((listener) => listener());
}

function subscribeConsent(cb: () => void) {
  listeners.add(cb);
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      cachedRaw = undefined;
      cb();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

function getConsentSnapshot(): CookieConsentState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    if (!raw) {
      cachedParsed = null;
      return null;
    }
    const parsed = JSON.parse(raw) as Partial<CookieConsentState>;
    if (typeof parsed.analytics === "boolean") {
      cachedParsed = {
        essential: true,
        analytics: parsed.analytics,
        updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : "",
      };
      return cachedParsed;
    }
    cachedParsed = null;
    return null;
  } catch {
    return null;
  }
}

function getConsentServerSnapshot(): CookieConsentState | null {
  return null;
}

function saveConsent(analytics: boolean) {
  const payload: CookieConsentState = {
    essential: true,
    analytics,
    updatedAt: new Date().toISOString(),
  };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage errors in private browsing
  }
  notify();
}

export function openCookieSettings() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(OPEN_SETTINGS_EVENT));
  }
}

function subscribeMounted() {
  return () => {};
}

function getMountedSnapshot() {
  return true;
}

function getMountedServerSnapshot() {
  return false;
}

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

export function CookieConsent() {
  const pathname = usePathname();
  const isStudio = pathname?.startsWith("/studio") ?? false;

  const mounted = useSyncExternalStore(
    subscribeMounted,
    getMountedSnapshot,
    getMountedServerSnapshot,
  );
  const consent = useSyncExternalStore(
    subscribeConsent,
    getConsentSnapshot,
    getConsentServerSnapshot,
  );
  const reduced = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );

  const [readyToShow, setReadyToShow] = useState(false);
  const [forceOpen, setForceOpen] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);
  const [analyticsDraft, setAnalyticsDraft] = useState(true);

  // Show gently after initial paint so hero & preloader stay uninterrupted
  useEffect(() => {
    if (!mounted || isStudio) return;
    const timer = window.setTimeout(() => setReadyToShow(true), 1200);
    return () => window.clearTimeout(timer);
  }, [mounted, isStudio]);

  // Allow reopening anytime from the Footer "Cookie settings" trigger
  useEffect(() => {
    const onReopen = () => {
      const current = getConsentSnapshot();
      setAnalyticsDraft(current ? current.analytics : true);
      setShowPreferences(true);
      setForceOpen(true);
    };
    window.addEventListener(OPEN_SETTINGS_EVENT, onReopen);
    return () => window.removeEventListener(OPEN_SETTINGS_EVENT, onReopen);
  }, []);

  const handleAcceptAll = useCallback(() => {
    saveConsent(true);
    setForceOpen(false);
    setShowPreferences(false);
  }, []);

  const handleRejectNonEssential = useCallback(() => {
    saveConsent(false);
    setForceOpen(false);
    setShowPreferences(false);
  }, []);

  const handleSaveCustom = useCallback(() => {
    saveConsent(analyticsDraft);
    setForceOpen(false);
    setShowPreferences(false);
  }, [analyticsDraft]);

  const visible = mounted && !isStudio && (forceOpen || (readyToShow && consent === null));

  return (
    <AnimatePresence>
      {visible ? (
        <motion.aside
          role="region"
          aria-label="Cookie preferences"
          initial={reduced ? { opacity: 1 } : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
          transition={{ duration: reduced ? 0.05 : 0.28, ease: [0.77, 0, 0.18, 1] }}
          className="fixed inset-x-[var(--gutter)] bottom-[88px] z-[70] border border-[var(--line)] bg-bone text-ink sm:inset-x-auto sm:bottom-5 sm:left-[var(--gutter)] sm:w-[430px]"
        >
          {/* Header Row */}
          <div className="flex items-center justify-between gap-3 border-b border-[var(--line-soft)] px-5 py-3">
            <p className="label text-mid">
              <span className="text-cocoa">Cookies</span>
              <span className="mx-2">—</span>
              <span>Privacy notice</span>
            </p>
            <div className="flex items-center gap-3">
              <Link
                href="/privacy"
                className="label text-mid underline underline-offset-4 transition-colors hover:text-ink"
              >
                Policy
              </Link>
              <button
                type="button"
                aria-label="Reject non-essential cookies and close"
                onClick={handleRejectNonEssential}
                className="label grid h-6 w-6 place-items-center border border-[var(--line-soft)] text-ink transition-colors hover:border-ink hover:bg-ink hover:text-bone"
              >
                ×
              </button>
            </div>
          </div>

          {/* Copy */}
          <div className="px-5 py-4">
            <p className="text-[0.86rem] leading-relaxed text-ink-soft">
              We use essential cookies to keep bookings and theme preferences working, and optional analytics to improve the studio experience.
            </p>

            {/* Expandable Preferences */}
            {showPreferences ? (
              <div className="mt-4 space-y-2.5 border-t border-[var(--line-soft)] pt-4">
                <div className="flex items-start justify-between gap-4 border border-[var(--line-soft)] bg-bone-deep/40 px-3.5 py-2.5">
                  <div>
                    <p className="label text-ink">Essential</p>
                    <p className="mt-0.5 text-[0.78rem] text-mid">
                      Theme choice, session state, and pickup booking security.
                    </p>
                  </div>
                  <span className="label shrink-0 bg-ink/10 px-2 py-1 text-ink">
                    Always on
                  </span>
                </div>

                <div className="flex items-start justify-between gap-4 border border-[var(--line-soft)] px-3.5 py-2.5">
                  <div>
                    <p className="label text-ink">Analytics &amp; Speed</p>
                    <p className="mt-0.5 text-[0.78rem] text-mid">
                      Anonymous page visits and Core Web Vitals. Never sold.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={analyticsDraft}
                    onClick={() => setAnalyticsDraft((prev) => !prev)}
                    className={cx(
                      "label shrink-0 border px-2.5 py-1 transition-colors",
                      analyticsDraft
                        ? "border-cocoa bg-cocoa text-bone"
                        : "border-[var(--line)] bg-bone text-mid hover:border-ink hover:text-ink",
                    )}
                  >
                    {analyticsDraft ? "On" : "Off"}
                  </button>
                </div>
              </div>
            ) : null}

            {/* Action Buttons */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {showPreferences ? (
                <>
                  <button
                    type="button"
                    onClick={handleSaveCustom}
                    className="label flex-1 bg-ink px-4 py-2.5 text-center text-bone transition-colors hover:bg-cocoa"
                  >
                    Save preferences
                  </button>
                  <button
                    type="button"
                    onClick={handleAcceptAll}
                    className="label border border-[var(--line)] bg-bone px-4 py-2.5 text-ink transition-colors hover:border-ink hover:bg-ink hover:text-bone"
                  >
                    Accept all
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleAcceptAll}
                    className="label flex-1 bg-ink px-4 py-2.5 text-center text-bone transition-colors hover:bg-cocoa"
                  >
                    Accept all
                  </button>
                  <button
                    type="button"
                    onClick={handleRejectNonEssential}
                    className="label flex-1 border border-[var(--line)] bg-bone px-4 py-2.5 text-center text-ink transition-colors hover:border-ink hover:bg-ink hover:text-bone"
                  >
                    Reject all
                  </button>
                </>
              )}
            </div>

            {!showPreferences ? (
              <div className="mt-3 flex justify-center">
                <button
                  type="button"
                  onClick={() => {
                    setAnalyticsDraft(consent ? consent.analytics : true);
                    setShowPreferences(true);
                  }}
                  className="label text-mid underline underline-offset-4 transition-colors hover:text-ink"
                >
                  Manage preferences
                </button>
              </div>
            ) : null}
          </div>
        </motion.aside>
      ) : null}
    </AnimatePresence>
  );
}

export function CookieSettingsButton() {
  return (
    <button
      type="button"
      onClick={openCookieSettings}
      className="label text-left text-[var(--footer-muted)] transition-colors hover:text-[var(--footer-fg)]"
    >
      Cookie settings
    </button>
  );
}

export function ConsentAwareTelemetry() {
  const consent = useSyncExternalStore(
    subscribeConsent,
    getConsentSnapshot,
    getConsentServerSnapshot,
  );

  if (!consent?.analytics) return null;

  return (
    <>
      <Analytics />
      <SpeedInsights />
    </>
  );
}
