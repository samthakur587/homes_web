import {
  EditorialSlides,
  type EditorialSlide,
} from "@/components/sections/EditorialSlides";
import { founderCredit, homeStory, storyImages, work } from "@/content/site";

export function Story({
  line = homeStory,
  credit = founderCredit,
}: {
  line?: string;
  credit?: string;
}) {
  const storySlides: EditorialSlide[] = [
    {
      id: "story-chapter-1",
      label: "Chapter 01 · Privacy",
      headline: line,
      italicWord: "private,",
      caption:
        "Born from a quiet observation in Bengaluru — tailoring should feel unhurried, respectful, and completely private.",
      image: storyImages.home,
      imageAlt:
        "South Indian woman with jasmine flowers wearing a tailored emerald brocade criss-cross tie-back saree blouse",
    },
    {
      id: "story-chapter-2",
      label: "Chapter 02 · Craft",
      headline: "Built around your sarees.",
      italicWord: "sarees.",
      caption:
        "Whether stitching for a new weave or a cherished heirloom from your mother's wardrobe, we craft the fit and source the cloth.",
      image: storyImages.studio,
      imageAlt: "Measuring a saree blouse carefully on a dress form in the studio",
    },
    {
      id: "story-chapter-3",
      label: "Chapter 03 · Heritage",
      headline: "Bengaluru to ESMOD Paris.",
      italicWord: "Paris.",
      caption: `${credit} — architecture in Bengaluru led to Fashion Design at ESMOD Paris, returning home to rewrite how women get blouses tailored.`,
      image: work[19],
      imageAlt:
        "Cocoa Comes Home bespoke navy raw-silk saree blouse with hand-beaded gold zardosi neckline and scalloped cuffs",
      fit: "contain",
      action: { label: "Read the full letter", href: "/story" },
    },
  ];

  return (
    <EditorialSlides
      id="story"
      sectionIndex="06"
      sectionLabel="Our story"
      slides={storySlides}
    />
  );
}
