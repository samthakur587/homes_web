import { defineField, defineType } from "sanity";

const service = defineType({
  name: "service",
  title: "Service",
  type: "document",
  fields: [
    defineField({ name: "index", type: "string", title: "Index" }),
    defineField({ name: "title", type: "string", title: "Title" }),
    defineField({ name: "line", type: "string", title: "Line" }),
  ],
});

const priceRow = defineType({
  name: "priceRow",
  title: "Price",
  type: "document",
  fields: [
    defineField({ name: "order", type: "number", title: "Order" }),
    defineField({ name: "name", type: "string", title: "Name" }),
    defineField({ name: "amount", type: "number", title: "Amount" }),
    defineField({ name: "prefix", type: "string", title: "Prefix" }),
  ],
});

const galleryImage = defineType({
  name: "galleryImage",
  title: "Gallery image",
  type: "document",
  fields: [
    defineField({ name: "order", type: "number", title: "Order" }),
    defineField({ name: "alt", type: "string", title: "Alt text" }),
    defineField({
      name: "tags",
      type: "array",
      of: [{ type: "string" }],
      options: { list: ["blouse", "handwork", "saree"] },
    }),
    defineField({ name: "image", type: "image", options: { hotspot: true } }),
  ],
});

const story = defineType({
  name: "story",
  title: "Story",
  type: "document",
  fields: [
    defineField({ name: "homeLine", type: "string", title: "Home line" }),
    defineField({ name: "credit", type: "string", title: "Credit" }),
    defineField({
      name: "paragraphs",
      title: "Story paragraphs",
      type: "array",
      of: [{ type: "text" }],
    }),
    defineField({
      name: "founder",
      title: "Founder paragraphs",
      type: "array",
      of: [{ type: "text" }],
    }),
  ],
});

const processStep = defineType({
  name: "processStep",
  title: "Process step",
  type: "document",
  fields: [
    defineField({ name: "index", type: "string" }),
    defineField({ name: "title", type: "string" }),
    defineField({ name: "line", type: "text" }),
  ],
});

export const schemaTypes = [service, priceRow, galleryImage, story, processStep];
