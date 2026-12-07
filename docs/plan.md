# Plan — Cocoa Comes Home

Status: waiting for approval. No application code until this plan is accepted.

Design language: `docs/design-language.md`. Verbatim copy: `docs/content-inventory.md`. Rules for later sessions: `CLAUDE.md`.

## What this is

A single-brand site for Prarthana Umesha’s doorstep saree-blouse practice in Bengaluru. People should understand the service in one screen, trust the fit and the privacy of a home visit, and book a pickup. It is not a shop. Nothing is added to make it look like BLANC’s catalogue.

Quality bar: the page should feel authored — hairlines, type, and photographs doing the work — and it should pass Lighthouse 95 on mobile with LCP under 2s and CLS near 0.

## Recommendations that need a yes

These are the forks. Phase 1 will follow this list unless you change it.

1. **Gallery is a masonry of hairline frames, not a scroll-jacked rail.** BLANC’s catalogue is an asymmetric framed grid. A second pinned horizontal gallery, on top of the pinned process, is the pattern that drops frame rate on a mid-range phone and traps keyboard users. Home gets the masonry with a staggered reveal. `/gallery` is the same grid with filters (blouse, handwork, saree finishing). One pinned sequence only: the three process steps.
2. **The hero photograph stays in colour.** Gallery and process images rest in grayscale and resolve to colour on hover. Grain on all of them.
3. **The 12-column grid is structural, not printed.** Alignment, frames, and full-bleed rules. No column overlay behind the photographs.
4. **The wordmark is set in Inter Tight, lowercase: `cocoa comes home`.** The current logo bitmap is kept as a reference and a favicon source, not as the hero mark. The small dress icon returns only if you want it redrawn as a 1px line mark.
5. **Fonts.** Inter Tight (display and body), Instrument Serif italic (one to three words), IBM Plex Mono (labels, prices, nav, marquee). ACONY, Neue Montreal, and PP Neue Montreal are not used unless you supply a licence.
6. **WhatsApp is an ink square, cocoa on hover.** Not the green circle. The link and the prefilled message stay exactly as they are.
7. **Sanity for content. Supabase for leads. Resend for the email to Prarthana.** She edits gallery, prices, services, and story in Sanity without a deploy of code. The booking action writes a row and sends mail. A Google Sheet webhook is the fallback only if you would rather not run Supabase.
8. **No shader in phase 1–2.** A fabric ripple on the hero is reconsidered at the end of phase 3, and only if the still image feels flat. It ships lazy, with the photograph as the fallback.
9. **Copy stays verbatim,** including the two rough sentences called out in the content inventory.
10. **Section order follows the brief,** not the WordPress page. “Crafted for every occasion” moves to sit between the gallery and the pricing.
11. **Service area.** The map draws the polygon from the current Google My Map. The form accepts a 6-digit PIN that starts with `560`. If the PIN is outside the polygon but still `560xxx`, the success state says we may not serve that pocket yet and offers WhatsApp. Anything else gets that message immediately and does not pretend to book.

## Sitemap

```
/                 Home, one page, anchored
  #process
  #service-area
  #work
  #services
  #pricing
  #story
  #founder
  #book
/gallery          Full archive, filters, same lightbox
/privacy          Booking data, contact, deletion
/studio           Sanity Studio, noindex, authenticated
(not-found)       Brutalist 404 with a way back and a booking link
```

Sticky nav, all routes: wordmark, Services & Pricing, Our Story, Book Now. On small screens the links become a full-viewport menu: bone ground, display-size links, mono indexes, hairline between items, focus trapped, Esc closes.

A 2px scroll-progress rule sits on the home page only. The WhatsApp square is on every page.

## Home, top to bottom

1. **Nav.** Fixed. Bone ground, hairline under it. Transparent over the hero until the first scroll, then bone with a hairline.
2. **Hero.** Display headline “Tailoring made convenient.” with *convenient.* in serif italic. The live supporting sentence. The four-step rail. One primary booking control and the hours. The real blouse photograph, colour, grain, hard crop, slight parallax.
3. **Marquee.** `NOW SERVING BENGALURU ◇`
4. **Process.** Pinned 01 / 02 / 03. Numeral, title, the live paragraph, one image per step.
5. **Service area.** The sentence from the live site. Monochrome map, cocoa hairline for the polygon, a dot only if we have a real studio point. We do not invent an address. The public fact is Bengaluru, by appointment.
6. **Our Work.** Twenty frames. Masonry. Click opens the lightbox.
7. **Services.** Four numbered blocks, “Crafted for every occasion.” One of the live service photographs, framed.
8. **Pricing.** Hairline table, the note about fabric procurement, the free alteration line.
9. **Story.** Split. The comfort-and-privacy passage set as the pull quote. Story photograph.
10. **Founder.** Prarthana’s three paragraphs, attribution, ESMOD kept as she wrote it. Word-by-word reveal on the pull quote only.
11. **Booking.** The form. Hours repeated. WhatsApp text link beside it.
12. **Footer.** Contact, Instagram, email, phone, copyright, privacy.

## Component list

### `components/ui`

- `Wordmark`
- `Rule` — full-bleed or inset 1px
- `Kicker` — mono index and label
- `Button` — primary, ghost; label slide; magnet on fine pointers
- `TextLink`
- `Marquee`
- `Cursor` — client, fine pointers only
- `ProgressBar`
- `Menu` — full-screen, focus trap
- `Lightbox` — dialog, layout animation, keyboard, swipe
- `Field`, `CheckboxGroup`, `FormMessage`
- `WhatsAppButton`
- `Grain`

### `components/sections`

- `Nav`
- `Hero`
- `Process`
- `ServiceArea`
- `Gallery` — shared by home and `/gallery`
- `Services`
- `Pricing`
- `Story`
- `Founder`
- `Booking`
- `Footer`
- `Preloader`

### `components/layout`

- `SmoothScroll` — Lenis, client, off when reduced motion
- `PageTransition`
- `Grid` — the 12-column wrapper, no visible overlay
- `Section` — rule, kicker, id, padding

### Libraries

- `lib/animations/gsap.ts` — register ScrollTrigger once, respect reduced motion
- `lib/animations/reveal.ts` — line masks, word opacity
- `lib/animations/lenis.ts` — ticker sync
- `lib/booking/schema.ts` — Zod
- `lib/booking/pincode.ts` — `560` prefix plus polygon test
- `lib/booking/rate-limit.ts`
- `lib/sanity/` — client, queries, image builder
- `content/site.ts` — typed fallback copy from the inventory, used when Sanity is empty and during build

## Animation inventory

| Moment | Where | Engine | Reduced motion |
| --- | --- | --- | --- |
| Wordmark and 0–100 counter, then curtain | Preloader | GSAP | Skip to the page |
| Headline line masks, step rail | Hero | GSAP | Static |
| Hero parallax, optional ripple later | Hero | GSAP, shader only if approved in phase 3 | Still image |
| Marquee speed from scroll velocity | Marquee | GSAP / Lenis velocity | Static row |
| Pin, numeral 01→02→03, image swap | Process | ScrollTrigger | Stacked steps |
| Staggered frame reveal | Gallery | GSAP | Static |
| Shared-element open, arrows, swipe | Lightbox | Motion | Cut, no shared element required |
| Row invert, price count-up | Pricing | CSS + a small client counter | Final prices |
| Word opacity along the quote | Founder | ScrollTrigger | Full ink |
| Label slide, 8px magnet | Buttons | CSS and pointer, Motion if the magnet needs it | Colour change only |
| Dot to VIEW / DRAG / BOOK | Cursor | client | System cursor |
| Clip curtain between routes | App shell | Motion | 200ms fade |
| Top progress rule | Home | ScrollTrigger `scaleX` | Hidden |

Lenis drives scroll and is synced to the GSAP ticker. Pins are scrubbed. Nothing animates width, height, top, or margin.

## Folder structure

```
app/
  layout.tsx
  page.tsx
  gallery/page.tsx
  privacy/page.tsx
  studio/[[...tool]]/page.tsx
  not-found.tsx
  sitemap.ts
  robots.ts
  actions/book.ts
  opengraph-image.tsx
components/
  ui/
  sections/
  layout/
lib/
  animations/
  booking/
  sanity/
content/
  site.ts
styles/
  tokens.css
  globals.css
public/
  images/        optimised AVIF/WebP originals and blur placeholders
  grain.svg
reference/       BLANC boards. Not imported by the app. Not deployed.
docs/
sanity/
  schemas/
```

Server Components by default. A file gets `"use client"` only if it needs a listener, GSAP, Lenis, the cursor, the lightbox, the menu, or the form.

## Data

Sanity types:

- `siteSettings` — phone, email, WhatsApp URL, Instagram, hours, marquee text
- `service` — index, title, body, image
- `priceRow` — name, price label (the words “Starts from” stay when that is the live price), note
- `galleryImage` — image, alt, tags (`blouse`, `handwork`, `saree`)
- `story` — paragraphs, pull quote, founder name, portrait
- `processStep` — index, title, body, image

The repo ships the current copy and the 20 images as the fallback, so the site builds before the studio is filled. Sanity overrides when published.

Booking payload:

- name, phone (`+91` and 10 digits), email, products (one or more), pincode
- honeypot field, rejected silently
- rate limit by IP and by phone
- server action validates with Zod again
- writes to Supabase `leads`
- Resend emails `contact@cocoacomeshome.in`
- the browser shows an animated confirmation and a WhatsApp link either way, so a failed email does not trap the person

## Engineering gates

Each phase ends with: what shipped, screenshots at 390, 768, and 1440, Lighthouse (mobile) and axe notes, and a commit. Scores under 95 get fixed before the next phase starts, except where a later phase is the thing that will fix them (third-party studio, unoptimised source PNG). Those exceptions get named.

Targets: Lighthouse performance, accessibility, SEO, and best practices each at least 95 on mobile. LCP under 2s. CLS near 0. WCAG AA. Visible focus. Semantic landmarks. Lightbox and menu operable by keyboard.

SEO: the existing title and description, OG image, `sitemap.ts`, `robots.ts`, LocalBusiness JSON-LD.

## Phases

### 1 — Foundation

Next.js (App Router), TypeScript strict, Tailwind v4, tokens in `styles/tokens.css`, the three fonts, the grid and section chrome, Lenis and GSAP registered and doing nothing visible yet, reduced-motion switch, `CLAUDE.md` already in the repo. Empty home that proves the type, the rules, and the grid at the three widths.

### 2 — Static page

Every section, both extra routes, and the 404, with real copy and optimised images. Responsive. No choreography beyond focus states and hover colour. This is the page a reduced-motion visitor keeps.

### 3 — Motion

Preloader, hero masks, marquee, process pin, quote reveal, button motion, cursor, page transition, progress rule. Shader only if you still want it after seeing phase 3.

### 4 — Gallery, map, pricing

Lightbox, `/gallery` filters, MapLibre polygon, price count-up and row invert.

### 5 — Booking and CMS

Form, validation, pincode behaviour, honeypot, rate limit, Resend, Supabase, Sanity schemas and studio, content wired with the local fallback.

### 6 — Release

Metadata, JSON-LD, sitemap, robots, OG, axe, Lighthouse, Playwright shots at 390 / 768 / 1440, fixes, Vercel, Analytics, Speed Insights.

## Out of scope

Online payment, accounts, a cart, a blog, a live chat other than WhatsApp, Hindi or Kannada typesetting, and a native app. A second language can be a later project; it is not a hidden phase.
