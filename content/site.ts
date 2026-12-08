import images from "./image-manifest.json";

export const site = {
  name: "Cocoa Comes Home",
  wordmark: "cocoa comes home",
  title:
    "cocoa comes home | Saree Blouse Tailoring at Your Doorstep — Bengaluru",
  description:
    "Expert saree blouse tailoring that comes to you. We collect your fabric, stitch with precision, and deliver to your doorstep. Now open in Bhartiya City, Bengaluru. Book your pickup today.",
  url: "https://cocoacomeshome.in",
  phone: "+91 9606839718",
  phoneHref: "tel:+919606839718",
  email: "contact@cocoacomeshome.in",
  instagram: "https://www.instagram.com/cocoacomeshome",
  instagramLabel: "@cocoacomeshome",
  whatsapp:
    "https://wa.me/919606839718?text=Hi%2C%20I%20want%20to%20book%20a%20pickup%20with%20Cocoa%20Comes%20Home.",
  city: "Bengaluru",
  hours: "Bengaluru · 8am–7pm",
  hoursLong: "All days · 8am – 7pm · By appointment only",
  priceRange: "₹590–₹4,500",
} as const;

export type Picture = {
  src: string;
  width: number;
  height: number;
  blur: string;
};

const picture = images;

export const heroImage: Picture = picture.hero;
export const storyImage: Picture = picture.story;
export const serviceImage: Picture = picture.service;

export const atelierImages = {
  classic: picture.atelierClassic as Picture,
  handwork: picture.atelierHandwork as Picture,
  saree: picture.atelierSaree as Picture,
  fabric: picture.atelierFabric as Picture,
} as const;

export const storyImages = {
  home: picture.storyHome as Picture,
  studio: picture.story as Picture,
  paris: picture.storyParis as Picture,
} as const;

export type WorkTag = "blouse" | "handwork" | "saree";

const alts = [
  "Light blue blouse with a fringed hem, on a hanger",
  "Light blue blouse, tie closure at the back",
  "Olive blouse with a deep neckline, on a hanger",
  "Olive blouse, open back with a tie",
  "Orange blouse with a gold border",
  "Orange blouse with a keyhole back and gold work",
  "Rust blouse with a lattice back",
  "Orange blouse with a criss-cross back",
  "Green halter blouse, on a hanger",
  "Magenta blouse with a scalloped gold neckline",
  "Magenta blouse with a sweetheart neck",
  "Magenta blouse, seen from the back",
  "Dark green blouse with a piped neck",
  "Dark green striped blouse, on a hanger",
  "Pale gold blouse with a scalloped sleeve",
  "Pale gold blouse, seen from the back",
  "Black blouse with a tied back",
  "Black square-neck blouse, on a hanger",
  "Navy blouse with a gold edge",
  "Navy blouse with a gold scalloped hem",
];

const handwork = new Set([1, 5, 6, 7, 8, 10, 15, 19, 20]);

const spans = [
  "lg:col-span-7",
  "lg:col-span-5",
  "lg:col-span-4",
  "lg:col-span-4",
  "lg:col-span-4",
  "lg:col-span-6",
  "lg:col-span-6",
  "lg:col-span-5",
  "lg:col-span-7",
  "lg:col-span-4",
  "lg:col-span-8",
  "lg:col-span-4",
  "lg:col-span-5",
  "lg:col-span-7",
  "lg:col-span-4",
  "lg:col-span-4",
  "lg:col-span-4",
  "lg:col-span-6",
  "lg:col-span-6",
  "lg:col-span-6",
];

export type WorkImage = Picture & {
  id: string;
  alt: string;
  tags: WorkTag[];
  span: string;
};

export const work: WorkImage[] = alts.map((alt, index) => {
  const n = index + 1;
  const key = `g${n}` as keyof typeof picture;
  const tags: WorkTag[] = ["blouse"];
  if (handwork.has(n)) tags.push("handwork");
  return {
    id: `work-${String(n).padStart(2, "0")}`,
    alt,
    tags,
    span: spans[index] ?? "lg:col-span-6",
    ...picture[key],
  };
});

export const steps = [
  {
    index: "01",
    title: "We collect",
    line: "We visit, measure, and take the fabric.",
    image: work[2],
  },
  {
    index: "02",
    title: "We stitch",
    line: "Handpicked tailors, cut to your measurements.",
    image: work[8],
  },
  {
    index: "03",
    title: "We deliver",
    line: "To your door. Altered if it needs it.",
    image: work[16],
  },
] as const;

export const services = [
  {
    index: "01",
    title: "Classic blouses",
    line: "Non-padded and padded, double lined.",
  },
  {
    index: "02",
    title: "Handwork",
    line: "Embroidery, mirror work, zari.",
  },
  {
    index: "03",
    title: "Saree fall & pico",
    line: "Fall and pico, finished clean.",
  },
  {
    index: "04",
    title: "Fabric",
    line: "We source cloth to match the saree.",
  },
] as const;

export const prices = [
  { name: "Classic non-padded blouse", amount: 1990, prefix: "" },
  { name: "Classic padded blouse", amount: 2490, prefix: "" },
  { name: "Blouses with handwork", amount: 4500, prefix: "Starts from" },
  { name: "Saree fall, pico", amount: 590, prefix: "" },
  { name: "Saree kuchhu", amount: 790, prefix: "Starts from" },
] as const;

export const products = [
  { id: "non-padded", label: "Non-padded blouse" },
  { id: "padded", label: "Padded blouse" },
  { id: "handwork", label: "Hand-work blouse" },
  { id: "saree", label: "Saree (fall, pico, kuchhu)" },
] as const;

export type ProductId = (typeof products)[number]["id"];

export const homeStory =
  "Measured at home, in private, by appointment.";

export const founderCredit = "Prarthana Umesha · ESMOD Paris";

export const storyParagraphs = [
  "‘ cocoa comes home‘ was born from a simple but personal observation by our Founder. In a busy city like Bengaluru, getting a blouse stitched often involves navigating traffic, adjusting to a tailor’s availability, and at most times experiencing a lack of comfort while getting measured. Measurements may be taken by a man, the time and attention required for accuracy may not always be given, or the process may not feel as private as it should.",
  "We wanted to create a different kind of experience that felt more thoughtful, respectful of a woman’s comfort, and effortless in the middle of a busy day. With this in mind, ‘cocoa comes home’ focuses on crafting saree blouses with care, precision, and a deep attention to fit, while also reimagining the whole process of getting them made.",
  "At times, we may want an alternate blouse to complement a saree differently- whether it’s one of our own or a cherished piece from our mother’s wardrobe. Finding the right fabric that matches the saree and suits the style you have in mind definitely is a challenge. Leave the hassle to us, We also procure fabric!",
];

export const founderParagraphs = [
  "Since the days I made garments for my dolls, I have had a deep interest in art and design. I’ve always viewed fashion as a form of art through which one expresses identity and individuality. What we wear often becomes what we are remembered by and a reflection of how we feel.",
  "While studying Architecture in Bengaluru, I began to realise that fashion was where my true creative fulfillment lay. This led me to Paris, where I pursued Fashion Design at ESMOD. When I returned, I became increasingly aware of the need to make the process of getting garments made more thoughtful and accessible for individuals. After all, art, style, and fashion truly thrive in comfort.",
  "As someone who has made countless visits to tailors to have saree blouses stitched, often with very specific ideas in mind, I understand firsthand the challenges women could face during this process. I hope to rewrite this experience for you.",
];
