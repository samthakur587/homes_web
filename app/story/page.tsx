import type { Metadata } from "next";
import Image from "next/image";
import { storyImage } from "@/content/site";
import { getStoryContent } from "@/lib/sanity/queries";

export const metadata: Metadata = {
  title: "Our story",
  description:
    "Prarthana Umesha, trained at ESMOD Paris, on why Cocoa Comes Home measures women at home in Bengaluru.",
  alternates: { canonical: "/story" },
};

export default async function StoryPage() {
  const story = await getStoryContent();

  return (
    <main>
      <article className="mx-auto grid max-w-[var(--max)] grid-cols-4 gap-10 px-[var(--gutter)] py-[var(--section-y)] md:grid-cols-8 lg:grid-cols-12">
        <header className="col-span-4 lg:col-span-7">
          <p className="label text-mid">
            <span className="text-cocoa">07</span>
            <span className="mx-3">—</span>
            The studio
          </p>
          <h1 className="display mt-6 text-section">Our story</h1>
        </header>
        <div className="col-span-4 flex flex-col gap-6 lg:col-span-7">
          {story.paragraphs.map((paragraph) => (
            <p key={paragraph.slice(0, 24)} className="max-w-[62ch]">
              {paragraph}
            </p>
          ))}
        </div>
        <figure className="frame-media col-span-4 border border-ink md:col-span-4 lg:col-span-4 lg:col-start-9 lg:row-start-1 lg:row-span-2">
          <Image
            src={storyImage.src}
            alt="Measuring a blouse on a dress form in the studio"
            width={storyImage.width}
            height={storyImage.height}
            placeholder="blur"
            blurDataURL={storyImage.blur}
            className="h-auto w-full object-cover"
            sizes="(min-width: 1024px) 30vw, 100vw"
          />
        </figure>
        <div className="col-span-4 border-t border-[var(--line-soft)] pt-10 lg:col-span-7">
          <h2 className="display text-title">The Founder Speaks..</h2>
          <div className="mt-8 flex max-w-[62ch] flex-col gap-6">
            {story.founder.map((paragraph) => (
              <p key={paragraph.slice(0, 24)}>{paragraph}</p>
            ))}
          </div>
          <p className="label mt-10">— {story.credit}</p>
        </div>
      </article>
    </main>
  );
}
