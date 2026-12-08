"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { prefersReducedMotion } from "@/lib/utils";

const TEASER_MESSAGES = [
  "Hi there! Need a blouse stitched?",
  "Book a doorstep pickup",
  "Chat with our designer",
] as const;

function WhatsAppGlyph({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="currentColor"
    >
      <path d="M12.031 2C6.506 2 2.012 6.494 2.012 12.019c0 1.766.462 3.49 1.339 5.008L2 22l5.107-1.339a9.978 9.978 0 0 0 4.924 1.298h.004c5.524 0 10.019-4.495 10.019-10.02C22.054 6.494 17.556 2 12.031 2Zm0 18.268h-.003a8.26 8.26 0 0 1-4.212-1.153l-.302-.18-3.133.822.836-3.054-.197-.314a8.234 8.234 0 0 1-1.264-4.37c0-4.565 3.715-8.28 8.283-8.28 2.212 0 4.291.862 5.854 2.427a8.227 8.227 0 0 1 2.423 5.857c-.002 4.565-3.717 8.245-8.285 8.245Zm4.542-6.201c-.249-.125-1.473-.727-1.701-.81-.228-.083-.394-.125-.56.125-.166.249-.643.81-.789.976-.145.166-.29.187-.539.062-.249-.124-1.052-.388-2.004-1.237-.741-.661-1.241-1.477-1.387-1.726-.145-.249-.015-.384.11-.508.112-.112.249-.291.374-.436.124-.146.166-.25.249-.416.083-.166.041-.311-.021-.436-.062-.125-.56-1.35-.768-1.848-.202-.485-.408-.42-.56-.428-.145-.007-.311-.009-.477-.009-.166 0-.436.063-.664.312-.228.249-.872.852-.872 2.078 0 1.226.893 2.411 1.017 2.577.125.166 1.756 2.681 4.254 3.76.594.256 1.058.409 1.42.524.596.19 1.139.163 1.568.099.478-.071 1.473-.602 1.681-1.184.208-.581.208-1.08.146-1.184-.063-.103-.229-.166-.478-.29Z" />
    </svg>
  );
}

function getFormattedTime() {
  return new Date().toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });
}

export function WhatsAppButton() {
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(true);
  const [teaserIndex, setTeaserIndex] = useState(0);
  const [teaserVisible, setTeaserVisible] = useState(false);
  const [timeLabel, setTimeLabel] = useState("Online");
  const containerRef = useRef<HTMLDivElement>(null);

  // Cycling pop-up teaser beside the icon while the chat card is closed
  useEffect(() => {
    if (open || prefersReducedMotion()) {
      return;
    }

    let showTimer = 0;
    let hideTimer = 0;
    let nextTimer = 0;
    let cancelled = false;

    const runCycle = (idx: number) => {
      if (cancelled) return;
      setTeaserIndex(idx);
      setTeaserVisible(true);

      hideTimer = window.setTimeout(() => {
        if (cancelled) return;
        setTeaserVisible(false);

        nextTimer = window.setTimeout(() => {
          runCycle((idx + 1) % TEASER_MESSAGES.length);
        }, 1600);
      }, 3000);
    };

    showTimer = window.setTimeout(() => runCycle(0), 1400);

    return () => {
      cancelled = true;
      window.clearTimeout(showTimer);
      window.clearTimeout(hideTimer);
      window.clearTimeout(nextTimer);
    };
  }, [open]);

  // Close on Escape or outside click when card is open
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    const onPointerDown = (event: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  const handleToggle = () => {
    setOpen((prev) => {
      const next = !prev;
      if (next) {
        setUnread(false);
        setTeaserVisible(false);
        setTimeLabel(getFormattedTime());
      }
      return next;
    });
  };

  return (
    <div
      ref={containerRef}
      className="fixed right-[var(--gutter)] bottom-5 z-50 flex flex-col items-end gap-3"
    >
      {/* WhatsApp Chat Popup Card */}
      <div
        role="dialog"
        aria-label="Chat with Cocoa Comes Home on WhatsApp"
        aria-hidden={!open}
        className={`w-[min(330px,calc(100vw-2rem))] overflow-hidden rounded-[18px] bg-white text-[#111111] shadow-[0_14px_40px_rgba(0,0,0,0.16)] transition-all duration-300 ease-out ${
          open
            ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
            : "pointer-events-none translate-y-3 scale-95 opacity-0"
        }`}
      >
        {/* Card Header */}
        <div className="flex items-center justify-between border-b border-[#EFEFEF] px-5 py-4">
          <div className="flex items-center gap-3.5">
            <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#EAEAEA] bg-[#F6F4EF]">
              <Image
                src="/images/logo-mannequin.png"
                alt="Cocoa Comes Home"
                width={18}
                height={38}
                unoptimized
                className="h-8 w-auto object-contain"
              />
              <span
                aria-hidden="true"
                className="absolute right-0 bottom-0 h-3 w-3 rounded-full border-2 border-white bg-[#25D366]"
              />
            </div>
            <div>
              <p className="text-[0.98rem] font-semibold leading-tight text-[#111111]">
                Cocoa Comes Home
              </p>
              <p className="mt-0.5 text-[0.8rem] text-[#666666]">Online</p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Close WhatsApp chat popup"
            onClick={() => setOpen(false)}
            className="grid h-8 w-8 place-items-center rounded-full text-[1.25rem] leading-none text-[#8C8C8C] transition-colors hover:bg-[#F3F3F3] hover:text-[#111111]"
          >
            ×
          </button>
        </div>

        {/* Chat Body */}
        <div className="px-5 pt-3.5 pb-5">
          <p className="text-center text-[0.72rem] text-[#9A9A9A]">{timeLabel}</p>

          {/* Incoming Speech Bubble */}
          <div className="relative mt-3.5 inline-block max-w-[90%] rounded-[14px] rounded-tl-[4px] bg-[#F2F3F5] px-4 py-3 text-[0.9rem] leading-relaxed text-[#1E1E1E]">
            <span
              aria-hidden="true"
              className="absolute top-0 -left-2 h-0 w-0 border-t-[10px] border-r-[10px] border-t-[#F2F3F5] border-r-transparent border-l-[10px] border-l-transparent"
            />
            <p>Hey! Want to get a blouse stitched?</p>
            <p className="mt-2.5">Book a doorstep pickup in Bengaluru or ask us anything.</p>
          </div>

          {/* Green Chat on WhatsApp CTA */}
          <div className="mt-6 flex justify-center">
            <a
              href={site.whatsapp}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[#25D366] px-7 py-3 text-[0.95rem] font-semibold text-white shadow-[0_6px_18px_rgba(37,211,102,0.35)] transition-all duration-200 hover:bg-[#1EBE5D] hover:shadow-[0_8px_22px_rgba(37,211,102,0.45)]"
            >
              <WhatsAppGlyph size={20} />
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </div>
      </div>

      {/* Bottom Row: Cycling Teaser Bubble + Real Green Circular WhatsApp Button */}
      <div className="flex items-center gap-3">
        {!open ? (
          <button
            type="button"
            onClick={handleToggle}
            aria-hidden={!teaserVisible}
            tabIndex={teaserVisible ? 0 : -1}
            className={`rounded-full border border-black/10 bg-white px-4 py-2 text-[0.82rem] font-medium whitespace-nowrap text-[#111111] shadow-[0_6px_20px_rgba(0,0,0,0.12)] transition-all duration-300 ease-out hover:border-[#25D366] motion-reduce:hidden ${
              teaserVisible
                ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
                : "pointer-events-none translate-y-2 scale-95 opacity-0"
            }`}
          >
            <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-[#25D366] align-middle" />
            <span className="align-middle">{TEASER_MESSAGES[teaserIndex]}</span>
          </button>
        ) : null}

        <button
          type="button"
          onClick={handleToggle}
          aria-expanded={open}
          aria-label={open ? "Close WhatsApp chat" : "Open WhatsApp chat"}
          className="wa-icon group relative grid h-[58px] w-[58px] shrink-0 cursor-pointer place-items-center rounded-full bg-[#25D366] text-white shadow-[0_8px_24px_rgba(37,211,102,0.4)] transition-transform duration-300 hover:scale-105 hover:bg-[#1EBE5D] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#25D366]"
        >
          {/* Expanding green pulse ring */}
          <span
            aria-hidden="true"
            className="wa-pulse pointer-events-none absolute inset-0 rounded-full border-2 border-[#25D366]"
          />

          <span className="wa-glyph relative grid place-items-center">
            <WhatsAppGlyph size={30} />
          </span>

          {/* Red unread notification dot (clears after opening) */}
          {unread ? (
            <span
              aria-hidden="true"
              className="absolute top-0.5 right-0.5 h-3.5 w-3.5 rounded-full border-2 border-white bg-[#FF3B30]"
            />
          ) : null}
        </button>
      </div>
    </div>
  );
}
