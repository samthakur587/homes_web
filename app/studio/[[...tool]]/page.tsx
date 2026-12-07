import type { Metadata } from "next";
import { Studio } from "@/components/studio/Studio";

export const metadata: Metadata = {
  title: "Studio",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default function StudioPage() {
  if (!process.env.NEXT_PUBLIC_SANITY_PROJECT_ID) {
    return (
      <main className="px-[var(--gutter)] py-[var(--section-y)]">
        <h1 className="display text-section">Studio</h1>
        <p className="mt-6 max-w-[42ch]">
          Add NEXT_PUBLIC_SANITY_PROJECT_ID and the site will open the editor here. Until then, the published pages use the copy already in the project.
        </p>
      </main>
    );
  }

  return <Studio />;
}
