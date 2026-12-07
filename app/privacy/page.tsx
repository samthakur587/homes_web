import type { Metadata } from "next";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What Cocoa Comes Home collects when you book a pickup, and how to ask for it to be deleted.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-[var(--max)] px-[var(--gutter)] py-[var(--section-y)]">
      <p className="label text-mid">The record</p>
      <h1 className="display mt-6 text-section">Privacy</h1>
      <div className="mt-12 grid max-w-[68ch] gap-10">
        <section>
          <h2 className="label text-cocoa">What we collect</h2>
          <p className="mt-3">
            Your name, Indian mobile number, email, the pieces you are considering, and a 6-digit PIN code.
          </p>
        </section>
        <section>
          <h2 className="label text-cocoa">Why</h2>
          <p className="mt-3">
            To reply, to set a pickup time in Bengaluru, and to see whether that PIN sits inside the area we already serve.
          </p>
        </section>
        <section>
          <h2 className="label text-cocoa">Who sees it</h2>
          <p className="mt-3">
            The note is emailed to {site.email} and stored so the studio can answer you. It is not sold and it is not used for advertising.
          </p>
        </section>
        <section>
          <h2 className="label text-cocoa">Deletion</h2>
          <p className="mt-3">
            Write to {site.email} and ask for your booking note to be deleted. We will remove it.
          </p>
        </section>
      </div>
    </main>
  );
}
