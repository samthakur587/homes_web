import Link from "next/link";
import { site } from "@/content/site";

export function Footer() {
  return (
    <footer className="border-t border-[var(--line-soft)]">
      <div className="mx-auto grid max-w-[var(--max)] gap-10 px-[var(--gutter)] py-12 md:grid-cols-8 lg:grid-cols-12">
        <div className="md:col-span-4 lg:col-span-5">
          <p className="display text-[2rem] leading-none tracking-[-0.04em]">{site.wordmark}</p>
          <p className="label mt-4 text-mid">{site.hoursLong}</p>
        </div>
        <address className="not-italic md:col-span-4 lg:col-span-4">
          <p className="label text-mid">Get in touch</p>
          <ul className="mt-4 space-y-2">
            <li>
              <a className="hover:text-cocoa" href={site.phoneHref}>
                {site.phone}
              </a>
            </li>
            <li>
              <a className="hover:text-cocoa" href={`mailto:${site.email}`}>
                {site.email}
              </a>
            </li>
            <li>
              <a className="hover:text-cocoa" href={site.instagram} data-cursor="view">
                {site.instagramLabel}
              </a>
            </li>
            <li className="text-mid">{site.city}</li>
          </ul>
        </address>
        <div className="flex flex-col justify-between md:col-span-8 lg:col-span-3">
          <Link href="/privacy" className="label text-mid hover:text-ink">
            Privacy
          </Link>
          <p className="label mt-8 text-mid">Copyright © 2026 Cocoa Comes Home</p>
        </div>
      </div>
    </footer>
  );
}
