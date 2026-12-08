import {
  EditorialSlides,
  type EditorialSlide,
} from "@/components/sections/EditorialSlides";
import { atelierImages, work } from "@/content/site";
import type { ServiceItem } from "@/lib/sanity/queries";

const WHAT_WE_OFFER_SLIDES: EditorialSlide[] = [
  {
    id: "pickup",
    label: "Pickup",
    headline: "Measured at your door.",
    italicWord: "door.",
    caption:
      "A female designer visits your Bengaluru home for private measurements, neckline notes, and fabric pickup.",
    image: atelierImages.fabric,
    imageAlt:
      "Folded Indian Banarasi silk saree with woven gold zari border and jasmine flowers on a home table",
  },
  {
    id: "design",
    label: "Design",
    headline: "Shaped to your weave.",
    italicWord: "weave.",
    caption:
      "Necklines, sleeve silhouettes, keyhole backs, or shade-matched fabrics curated around each saree.",
    image: work[5],
    imageAlt:
      "Cocoa Comes Home bespoke orange silk saree blouse with keyhole back and gold zardosi work",
    fit: "contain",
  },
  {
    id: "stitch",
    label: "Stitch",
    headline: "Hand-finished in our studio.",
    italicWord: "studio.",
    caption:
      "Drafted, cut, lined, and finished by hand — from daily pure-silk blouses to bridal zardosi and maggam work.",
    image: atelierImages.handwork,
    imageAlt:
      "Studio portrait of a South Indian woman wearing a hand-embroidered maggam and zardosi bridal blouse with a red and gold Kanchipuram silk saree",
  },
  {
    id: "deliver",
    label: "Deliver",
    headline: "Returned ready to drape.",
    italicWord: "drape.",
    caption:
      "Delivered back to your door with clean saree fall, pico, and one complimentary fit alteration included.",
    image: atelierImages.saree,
    imageAlt:
      "Indian woman wearing a traditional yellow and pink Kanchipuram silk saree with a hand-embroidered blouse",
    action: { label: "See pricing", href: "#pricing" },
  },
];

export function Services({ items: _items }: { items?: ServiceItem[] }) {
  void _items;
  return (
    <EditorialSlides
      id="services"
      sectionIndex="04"
      sectionLabel="What we offer"
      slides={WHAT_WE_OFFER_SLIDES}
    />
  );
}
