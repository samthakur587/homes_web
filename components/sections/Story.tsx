import Image from "next/image";
import Link from "next/link";
import { Quote } from "@/components/ui/Quote";
import { founderCredit, homeStory, storyImage } from "@/content/site";

export function Story({
  line = homeStory,
  credit = founderCredit,
}: {
  line?: string;
  credit?: string;
}) {
  return (
    <section id="story" className="border-t border-ink" aria-labelledby="story-title">
      <div className="mx-auto grid max-w-[var(--max)] grid-cols-4 items-center gap-10 px-[var(--gutter)] py-[var(--section-y)] md:grid-cols-8 lg:grid-cols-12">
        <figure className="frame-media col-span-4 border border-ink md:col-span-4 lg:col-span-5" data-cursor="view">
          <Image
            src={storyImage.src}
            alt="Measuring a blouse on a dress form in the studio"
            width={storyImage.width}
            height={storyImage.height}
            placeholder="blur"
            blurDataURL={storyImage.blur}
            sizes="(min-width: 1024px) 40vw, 100vw"
            className="h-auto w-full object-cover"
          />
        </figure>
        <div className="col-span-4 lg:col-span-6 lg:col-start-7">
          <p className="label text-mid">
            <span className="text-cocoa">07</span>
            <span className="mx-3">—</span>
            The studio
          </p>
          <h2 id="story-title" className="sr-only">
            Our story
          </h2>
          <div className="mt-6">
            <Quote text={line} />
          </div>
          <p className="label mt-8 text-ink">{credit}</p>
          <Link href="/story" className="label mt-6 inline-block text-mid hover:text-ink" data-cursor="view">
            Read the letter
          </Link>
        </div>
      </div>
    </section>
  );
}
