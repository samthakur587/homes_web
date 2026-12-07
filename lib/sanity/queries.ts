import {
  founderCredit,
  founderParagraphs,
  homeStory,
  prices,
  services,
  site,
  storyParagraphs,
  work,
  type WorkImage,
} from "@/content/site";
import { getSanityClient } from "@/lib/sanity/client";

export type ServiceItem = { index: string; title: string; line: string };
export type PriceItem = { name: string; amount: number; prefix: string };

export type HomeContent = {
  storyLine: string;
  founder: string;
  services: ServiceItem[];
  prices: PriceItem[];
  work: WorkImage[];
};

const fallback: HomeContent = {
  storyLine: homeStory,
  founder: founderCredit,
  services: services.map((item) => ({ ...item })),
  prices: prices.map((item) => ({ ...item })),
  work,
};

type SanityHome = {
  storyLine?: string;
  founder?: string;
  services?: { index: string; title: string; line: string }[];
  prices?: { name: string; amount: number; prefix: string }[];
  steps?: { index: string; title: string; line: string }[];
  gallery?: {
    alt?: string;
    tags?: WorkImage["tags"];
    imageUrl?: string;
  }[];
};

const query = `{
  "storyLine": *[_type == "story"][0].homeLine,
  "founder": *[_type == "story"][0].credit,
  "services": *[_type == "service"] | order(index asc) { index, title, line },
  "prices": *[_type == "priceRow"] | order(order asc) { name, amount, prefix },
  "steps": *[_type == "processStep"] | order(index asc) { index, title, line },
  "gallery": *[_type == "galleryImage"] | order(order asc) {
    alt,
    tags,
    "imageUrl": image.asset->url
  }
}`;

export async function getHomeContent(): Promise<HomeContent> {
  const client = getSanityClient();
  if (!client) return fallback;
  try {
    const data = await client.fetch<SanityHome>(query, {}, { next: { revalidate: 60 } });
    return {
      storyLine: data.storyLine || fallback.storyLine,
      founder: data.founder || fallback.founder,
      services: data.services && data.services.length > 0 ? data.services : fallback.services,
      prices: data.prices && data.prices.length > 0 ? data.prices : fallback.prices,
      work:
        data.gallery && data.gallery.length > 0
          ? data.gallery.map((item, index) => {
              const base = fallback.work[index] ?? fallback.work[0];
              return {
                ...base,
                id: `cms-${index}`,
                alt: item.alt || base.alt,
                tags: item.tags?.length ? item.tags : base.tags,
                src: item.imageUrl || base.src,
              };
            })
          : fallback.work,
    };
  } catch {
    return fallback;
  }
}

export async function getStoryContent() {
  const client = getSanityClient();
  const base = {
    paragraphs: storyParagraphs,
    founder: founderParagraphs,
    credit: founderCredit,
  };
  if (!client) return base;
  try {
    const data = await client.fetch<{
      paragraphs?: string[];
      founder?: string[];
      credit?: string;
    }>(
      `*[_type == "story"][0]{ paragraphs, founder, credit }`,
      {},
      { next: { revalidate: 60 } },
    );
    return {
      paragraphs: data?.paragraphs?.length ? data.paragraphs : base.paragraphs,
      founder: data?.founder?.length ? data.founder : base.founder,
      credit: data?.credit || base.credit,
    };
  } catch {
    return base;
  }
}

export { site };
