import type { Metadata } from "next";
import { Gallery } from "@/components/sections/Gallery";
import { work } from "@/content/site";
import { getHomeContent } from "@/lib/sanity/queries";

export const metadata: Metadata = {
  title: "Our work",
  description: "Saree blouses stitched for women in Bengaluru. Classic cuts and handwork.",
  alternates: { canonical: "/gallery" },
};

export default async function GalleryPage() {
  const content = await getHomeContent();
  const images = content.work.length ? content.work : work;

  return (
    <main>
      <Gallery images={images} filterable />
    </main>
  );
}
