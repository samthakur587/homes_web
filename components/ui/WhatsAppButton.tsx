import { site } from "@/content/site";

export function WhatsAppButton() {
  return (
    <a
      href={site.whatsapp}
      data-cursor="book"
      aria-label="WhatsApp us"
      className="fixed right-[var(--gutter)] bottom-5 z-40 grid h-12 w-12 place-items-center border border-ink bg-ink text-bone transition-colors duration-300 hover:border-cocoa hover:bg-cocoa"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M5 19.5 6.2 16A8 8 0 1 1 8 18.2L5 19.5Z" />
        <path d="M9 10.2c.2 1.4 1.6 2.8 3 3.2" />
      </svg>
    </a>
  );
}
