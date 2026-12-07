import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-[var(--max)] flex-col justify-end px-[var(--gutter)] py-[var(--section-y)]">
      <p className="label text-cocoa">404</p>
      <h1 className="display mt-4 text-section">This page is not in the book.</h1>
      <Link href="/" className="label mt-10 inline-block border-b border-ink pb-1">
        Back home
      </Link>
    </main>
  );
}
