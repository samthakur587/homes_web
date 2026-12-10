import Link from "next/link";
import { site } from "@/content/site";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { CookieSettingsButton } from "@/components/ui/CookieConsent";

export function Footer() {
  return (
    <footer className="border-t border-[var(--line-soft)] bg-[var(--footer-bg)] text-[var(--footer-fg)] transition-colors duration-300">
      <div className="mx-auto grid max-w-[var(--max)] gap-10 px-[var(--gutter)] py-14 md:grid-cols-8 lg:grid-cols-12">
        <div className="md:col-span-4 lg:col-span-5">
          <Link href="/" aria-label="cocoa comes home" className="inline-flex items-center">
            <BrandLogo size="lg" inverted />
          </Link>
          <p className="label mt-4 text-[var(--footer-muted)]">{site.hoursLong}</p>
        </div>
        <address className="not-italic md:col-span-4 lg:col-span-4">
          <p className="label text-[var(--footer-muted)]">Get in touch</p>
          <ul className="mt-4 space-y-2">
            <li>
              <a className="transition-opacity hover:opacity-70" href={site.phoneHref}>
                {site.phone}
              </a>
            </li>
            <li>
              <a className="transition-opacity hover:opacity-70" href={`mailto:${site.email}`}>
                {site.email}
              </a>
            </li>
            <li>
              <a
                className="transition-opacity hover:opacity-70"
                href={site.instagram}
                data-cursor="view"
              >
                {site.instagramLabel}
              </a>
            </li>
            <li className="text-[var(--footer-muted)]">{site.city}</li>
          </ul>
        </address>
        <div className="flex flex-col justify-between pr-16 md:col-span-8 lg:col-span-3">
          <div className="flex flex-col items-start gap-2.5">
            <Link
              href="/privacy"
              className="label text-[var(--footer-muted)] transition-colors hover:text-[var(--footer-fg)]"
            >
              Privacy
            </Link>
            <CookieSettingsButton />
          </div>
          <p className="label mt-8 text-[var(--footer-muted)]">Copyright © 2026 Cocoa Comes Home</p>
        </div>
      </div>
    </footer>
  );
}
