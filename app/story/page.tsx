import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { homeStory, storyImages } from "@/content/site";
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
      <article className="mx-auto max-w-[var(--max)] px-[var(--gutter)] py-[var(--section-y)]">
        {/* Header */}
        <header className="grid grid-cols-4 gap-8 border-b border-[var(--line-soft)] pb-14 md:grid-cols-8 lg:grid-cols-12">
          <div className="col-span-4 lg:col-span-8">
            <p className="label text-mid">
              <span className="text-cocoa">06</span>
              <span className="mx-3">—</span>
              The studio
            </p>
            <h1 className="display mt-6 text-display">
              Our <span className="serif">story.</span>
            </h1>
            <p className="mt-6 max-w-[44ch] text-title leading-tight text-ink-soft">
              {homeStory}
            </p>
          </div>
          <div className="col-span-4 flex flex-col justify-end lg:col-span-4 lg:items-end">
            <p className="label text-ink">{story.credit}</p>
            <p className="label mt-2 text-mid">Bengaluru · Paris</p>
          </div>
        </header>

        {/* Part I: Why We Come to You */}
        <div className="mt-16 grid grid-cols-4 items-start gap-10 md:mt-24 md:grid-cols-8 lg:grid-cols-12 lg:gap-12">
          <div className="col-span-4 flex flex-col gap-6 md:col-span-4 lg:col-span-6">
            <p className="label text-cocoa">Part I · The Observation</p>
            {story.paragraphs.slice(0, 2).map((paragraph) => (
              <p key={paragraph.slice(0, 24)} className="max-w-[58ch] text-[1.05rem] leading-relaxed text-ink">
                {paragraph}
              </p>
            ))}
          </div>
          <figure className="frame-media col-span-4 md:col-span-4 lg:col-span-5 lg:col-start-8">
            <Image
              src={storyImages.home.src}
              alt="South Indian woman with jasmine flowers wearing a tailored emerald brocade criss-cross tie-back saree blouse"
              width={storyImages.home.width}
              height={storyImages.home.height}
              placeholder="blur"
              blurDataURL={storyImages.home.blur}
              className="h-auto w-full object-cover"
              sizes="(min-width: 1024px) 42vw, 100vw"
            />
          </figure>
        </div>

        {/* Part II: Craft & Fabric */}
        <div className="mt-20 grid grid-cols-4 items-center gap-10 md:mt-28 md:grid-cols-8 lg:grid-cols-12 lg:gap-12">
          <figure className="frame-media col-span-4 md:col-span-4 lg:col-span-5">
            <Image
              src={storyImages.studio.src}
              alt="Measuring a blouse on a dress form in the studio"
              width={storyImages.studio.width}
              height={storyImages.studio.height}
              placeholder="blur"
              blurDataURL={storyImages.studio.blur}
              className="h-auto w-full object-cover"
              sizes="(min-width: 1024px) 40vw, 100vw"
            />
          </figure>
          <div className="col-span-4 flex flex-col gap-6 md:col-span-4 lg:col-span-6 lg:col-start-7">
            <p className="label text-cocoa">Part II · Fabric &amp; Fit</p>
            {story.paragraphs.slice(2).map((paragraph) => (
              <p key={paragraph.slice(0, 24)} className="max-w-[58ch] text-[1.05rem] leading-relaxed text-ink">
                {paragraph}
              </p>
            ))}
          </div>
        </div>

        {/* Part III: The Founder Speaks */}
        <div className="mt-24 grid grid-cols-4 items-start gap-10 border-t border-[var(--line-soft)] pt-16 md:mt-32 md:grid-cols-8 lg:grid-cols-12 lg:gap-12">
          <div className="col-span-4 md:col-span-4 lg:col-span-6">
            <p className="label text-cocoa">Part III · Letter</p>
            <h2 className="display mt-4 text-section">
              The Founder <span className="serif">Speaks..</span>
            </h2>
            <div className="mt-8 flex max-w-[58ch] flex-col gap-6 text-[1.05rem] leading-relaxed text-ink">
              {story.founder.map((paragraph) => (
                <p key={paragraph.slice(0, 24)}>{paragraph}</p>
              ))}
            </div>
            <p className="label mt-10 text-ink">— {story.credit}</p>
            <Link
              href="/#book"
              className="label mt-8 inline-flex h-11 items-center gap-3 border border-ink bg-ink px-6 text-bone transition-colors hover:border-cocoa hover:bg-cocoa"
            >
              <span>Book a home appointment</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
          <figure className="frame-media col-span-4 md:col-span-4 lg:col-span-5 lg:col-start-8">
            <Image
              src={storyImages.paris.src}
              alt="Indian woman in a purple and gold Kanjeevaram silk saree and tailored zari blouse"
              width={storyImages.paris.width}
              height={storyImages.paris.height}
              placeholder="blur"
              blurDataURL={storyImages.paris.blur}
              className="h-auto w-full object-cover"
              sizes="(min-width: 1024px) 42vw, 100vw"
            />
          </figure>
        </div>
      </article>
    </main>
  );
}
