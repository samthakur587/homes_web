"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { bookPickup, type BookResult } from "@/app/actions/book";
import { products, site } from "@/content/site";
import { bookingSchema, type BookingInput } from "@/lib/booking/schema";
import { Button } from "@/components/ui/Button";
import { cx } from "@/lib/utils";

const SUBMITTED_KEY = "cch_booking_submitted";
const POPUP_DELAY_MS = 10_000;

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

export function BookingPopup() {
  const pathname = usePathname();
  const isStudio = pathname?.startsWith("/studio") ?? false;

  const [open, setOpen] = useState(false);
  const [result, setResult] = useState<BookResult | null>(null);

  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const hasShownRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const retryRef = useRef<number | null>(null);

  const reduced = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<BookingInput>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      products: [],
      pincode: "",
      company: "",
    },
  });

  // eslint-disable-next-line react-hooks/incompatible-library
  const selected = watch("products");

  const dismiss = useCallback(() => {
    hasShownRef.current = true;
    setOpen(false);
    window.requestAnimationFrame(() => openerRef.current?.focus());
  }, []);

  // Trigger after 10 seconds once the visitor has scrolled on the site
  useEffect(() => {
    if (isStudio) return;

    const alreadySubmitted = () => {
      try {
        return window.sessionStorage.getItem(SUBMITTED_KEY) === "1";
      } catch {
        return false;
      }
    };

    if (hasShownRef.current || alreadySubmitted()) return;

    let delayElapsed = false;
    let hasScrolled = window.scrollY > 10;

    const hasOtherModalOpen = () => {
      return Boolean(document.querySelector('[aria-modal="true"]'));
    };

    const tryOpen = () => {
      if (hasShownRef.current || alreadySubmitted()) return;
      if (!delayElapsed || !hasScrolled) return;
      if (hasOtherModalOpen()) {
        // Wait gently if another modal (e.g. Inspect Piece) is currently open
        retryRef.current = window.setTimeout(tryOpen, 2_000);
        return;
      }
      hasShownRef.current = true;
      openerRef.current = document.activeElement as HTMLElement | null;
      setOpen(true);
    };

    const markScrolled = () => {
      if (hasScrolled) return;
      hasScrolled = true;
      window.removeEventListener("scroll", markScrolled);
      window.removeEventListener("wheel", markScrolled);
      window.removeEventListener("touchmove", markScrolled);
      if (delayElapsed) tryOpen();
    };

    if (!hasScrolled) {
      window.addEventListener("scroll", markScrolled, { passive: true });
      window.addEventListener("wheel", markScrolled, { passive: true });
      window.addEventListener("touchmove", markScrolled, { passive: true });
    }

    timerRef.current = window.setTimeout(() => {
      delayElapsed = true;
      if (hasScrolled) tryOpen();
    }, POPUP_DELAY_MS);

    return () => {
      window.removeEventListener("scroll", markScrolled);
      window.removeEventListener("wheel", markScrolled);
      window.removeEventListener("touchmove", markScrolled);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      if (retryRef.current !== null) {
        window.clearTimeout(retryRef.current);
        retryRef.current = null;
      }
    };
  }, [isStudio]);

  // Body scroll lock, initial focus, Escape close, and Tab focus trap while open
  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.requestAnimationFrame(() => closeBtnRef.current?.focus());

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        dismiss();
        return;
      }

      if (event.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]):not([tabindex="-1"]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, dismiss]);

  async function onSubmit(values: BookingInput) {
    const response = await bookPickup(values);
    setResult(response);
    if (response.ok) {
      hasShownRef.current = true;
      try {
        window.sessionStorage.setItem(SUBMITTED_KEY, "1");
      } catch {
        // Ignore storage failures
      }
    }
  }

  if (isStudio) return null;

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-popup-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0.05 : 0.28, ease: [0.77, 0, 0.18, 1] }}
          className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto bg-ink/55 p-4 backdrop-blur-[2px] sm:p-6"
          onClick={(e) => {
            if (e.target === e.currentTarget) dismiss();
          }}
        >
          <motion.div
            ref={dialogRef}
            initial={reduced ? { opacity: 1 } : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
            transition={{ duration: reduced ? 0.05 : 0.34, ease: [0.77, 0, 0.18, 1] }}
            className="relative my-auto max-h-[calc(100svh-2rem)] w-full max-w-[620px] overflow-y-auto border border-[var(--line)] bg-bone text-ink"
          >
            {/* Top Bar */}
            <div className="flex items-center justify-between gap-4 border-b border-[var(--line-soft)] px-6 py-4 sm:px-8">
              <p className="label text-mid">
                <span className="text-cocoa">Doorstep pickup</span>
                <span className="mx-2.5">—</span>
                <span>Bengaluru</span>
              </p>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={dismiss}
                aria-label="Close booking popup"
                className="label inline-flex h-9 items-center gap-2 border border-[var(--line)] bg-bone px-3.5 text-ink transition-colors hover:border-ink hover:bg-ink hover:text-bone"
              >
                <span>Close</span>
                <span aria-hidden="true">×</span>
              </button>
            </div>

            {/* Body */}
            <div className="px-6 py-6 sm:px-8 sm:py-7">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 id="booking-popup-title" className="display text-[clamp(1.75rem,3.4vw,2.45rem)] text-ink">
                  Book your <span className="serif font-normal">pickup.</span>
                </h2>
                <p className="label text-mid">{site.hoursLong}</p>
              </div>
              <p className="mt-2.5 max-w-[46ch] text-[0.9rem] text-ink-soft">
                We come home to measure, collect your fabric, and deliver stitched. Leave your details and we will write back to set a time.
              </p>

              {result?.ok ? (
                <div role="status" className="mt-6 border border-[var(--line)] bg-bone-deep/55 p-6">
                  <p className="display text-title text-ink">
                    {result.outOfArea ? "We may not serve your area yet." : "Pickup requested."}
                  </p>
                  <p className="mt-3 max-w-[38ch] text-[0.92rem] text-ink-soft">
                    {result.outOfArea
                      ? "Send a note on WhatsApp and we will tell you plainly."
                      : "We will write back to set a time."}
                  </p>
                  <div className="mt-6 flex flex-wrap items-center gap-4">
                    <a
                      href={site.whatsapp}
                      target="_blank"
                      rel="noreferrer"
                      className="label inline-flex h-10 items-center bg-ink px-5 text-bone transition-colors hover:bg-cocoa"
                    >
                      Continue on WhatsApp
                    </a>
                    <button
                      type="button"
                      onClick={dismiss}
                      className="label border-b border-[var(--line)] pb-0.5 text-mid hover:text-ink"
                    >
                      Back to site
                    </button>
                  </div>
                </div>
              ) : (
                <form className="mt-6 grid gap-5" onSubmit={handleSubmit(onSubmit)} noValidate>
                  {/* Honeypot */}
                  <div className="absolute -left-[9999px] h-0 overflow-hidden" aria-hidden="true">
                    <label htmlFor="popup-company">Company</label>
                    <input id="popup-company" tabIndex={-1} autoComplete="off" {...register("company")} />
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <PopupField label="Name" error={errors.name?.message} htmlFor="popup-name">
                      <input
                        id="popup-name"
                        autoComplete="name"
                        placeholder="Your name"
                        className="field h-10 text-[0.95rem]"
                        {...register("name")}
                      />
                    </PopupField>

                    <PopupField label="Phone Number" error={errors.phone?.message} htmlFor="popup-phone">
                      <input
                        id="popup-phone"
                        inputMode="tel"
                        autoComplete="tel"
                        placeholder="98XXXXXXXX"
                        className="field h-10 text-[0.95rem]"
                        {...register("phone")}
                      />
                    </PopupField>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <PopupField label="Email Address" error={errors.email?.message} htmlFor="popup-email">
                      <input
                        id="popup-email"
                        type="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        className="field h-10 text-[0.95rem]"
                        {...register("email")}
                      />
                    </PopupField>

                    <PopupField label="Bengaluru Pincode" error={errors.pincode?.message} htmlFor="popup-pincode">
                      <input
                        id="popup-pincode"
                        inputMode="numeric"
                        autoComplete="postal-code"
                        maxLength={6}
                        placeholder="560XXX"
                        className="field h-10 text-[0.95rem]"
                        {...register("pincode")}
                      />
                    </PopupField>
                  </div>

                  <fieldset>
                    <legend className="label text-mid">Product(s) Interested In</legend>
                    <div className="mt-2.5 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                      {products.map((product) => {
                        const checked = selected.includes(product.id);
                        return (
                          <label
                            key={product.id}
                            className={cx(
                              "flex cursor-pointer items-center justify-between border px-3 py-2.5 text-[0.86rem] transition-colors",
                              checked
                                ? "border-ink bg-ink text-bone"
                                : "border-[var(--line-soft)] bg-bone text-ink hover:border-[var(--line)]",
                            )}
                          >
                            <span>{product.label}</span>
                            <input
                              type="checkbox"
                              className="h-3.5 w-3.5 accent-[var(--cocoa)]"
                              checked={checked}
                              onChange={() => {
                                const next = checked
                                  ? selected.filter((id) => id !== product.id)
                                  : [...selected, product.id];
                                setValue("products", next, { shouldValidate: true });
                              }}
                            />
                          </label>
                        );
                      })}
                    </div>
                    {errors.products ? (
                      <p className="label mt-2 text-cocoa">{errors.products.message}</p>
                    ) : null}
                  </fieldset>

                  {result?.error ? (
                    <p role="alert" className="label text-cocoa">
                      {result.error}
                    </p>
                  ) : null}

                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--line-soft)] pt-5">
                    <Button type="submit" disabled={isSubmitting}>
                      {isSubmitting ? "Sending" : "Book my pickup"}
                    </Button>
                    <a
                      href={site.whatsapp}
                      target="_blank"
                      rel="noreferrer"
                      className="label border-b border-[var(--line)] pb-0.5 text-cocoa transition-colors hover:border-ink hover:text-ink"
                    >
                      Or WhatsApp us directly →
                    </a>
                  </div>
                </form>
              )}
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

function PopupField({
  label,
  htmlFor,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="label text-mid">
        {label}
      </label>
      <div className={cx("mt-1 border-b", error ? "border-cocoa" : "border-[var(--line-soft)]")}>
        {children}
      </div>
      {error ? <p className="label mt-1.5 text-cocoa">{error}</p> : null}
    </div>
  );
}
