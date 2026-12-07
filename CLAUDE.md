# Cocoa Comes Home

Award-level site for an independent blouse tailor in Bengaluru. Read `docs/design-language.md` before changing anything visual. Read `docs/content-inventory.md` before changing a word of copy. Read `docs/plan.md` for scope. If a change is not in the plan, ask first.

## Stack

- Next.js (App Router), TypeScript `strict`, React Server Components by default
- Tailwind CSS v4. Tokens live in `styles/tokens.css` as CSS variables. Tailwind reads those variables. Do not invent a parallel palette in a TS object.
- GSAP + ScrollTrigger for scroll choreography, the process pin, and text reveals
- Lenis for smooth scroll, synced to the GSAP ticker
- Motion for page transitions, the lightbox layout animation, and hover that CSS cannot hold
- `next/font` for Inter Tight, Instrument Serif, and IBM Plex Mono. No other families.
- `next/image` for photographs. AVIF and WebP, explicit sizes, blur placeholders.
- React Hook Form and Zod on the booking form. A Server Action sends mail with Resend and stores the lead in Supabase.
- Sanity for gallery, pricing, services, and story. The site must build from `content/site.ts` when Sanity is empty.
- MapLibre for the service-area map. No Google Maps embed.
- Vercel, with Analytics and Speed Insights.

Check current APIs against the docs (Context7 or the official docs) before writing GSAP, Lenis, Tailwind v4, or Next.js code from memory. These libraries move.

## Commands

Use the package manager the repo was initialised with. Do not add a second lockfile.

After phase 1 the expected scripts are `dev`, `build`, `lint`, and `typecheck`. `build` must pass before a phase is called done.

## Architecture

```
app/                  routes, metadata, server actions
components/ui/        buttons, fields, lightbox, cursor, marquee
components/sections/  one file per home section
components/layout/    nav shell, smooth scroll, page transition
lib/animations/       shared GSAP and Lenis setup
lib/booking/          zod schema, pincode, rate limit
lib/sanity/           client and queries
content/site.ts       typed fallback copy
styles/tokens.css     the only colour, type, and spacing source
styles/globals.css    base element styles
public/images/        optimised photographs
reference/            BLANC boards. Never import these. Never deploy them.
```

A component is a client component only when it needs a listener, a timeline, the cursor, the menu, the lightbox, or the form. Do not mark a whole section as a client component to animate one headline. Isolate the animated node.

## Design tokens

Defined in `styles/tokens.css` and documented in `docs/design-language.md`.

- Bone `#F2EFE9` is the page. Ink `#0E0E0E` is the text and the 1px rule. Mid `#6E6B66` is for labels that are not doing the reading on their own (darkened from `#8A8782` so 11px type clears 4.5:1). Cocoa `#5A3A2E` is the only accent: hover fills, the active index, prices, focus.
- Radius is 0. Shadows are 0. Gradients are 0.
- Display is Inter Tight, tight tracking, line-height under 0.95. Instrument Serif italic is for one to three words inside a display line, never for paragraphs. IBM Plex Mono is for indexes, nav, prices, the marquee, and form labels.
- Fluid type uses the clamps in the design language. Do not set a hero in raw `px`.
- Spacing uses the 4px scale. Section padding is the fluid token, not a one-off magic number.
- The grid is 12 columns. It shows up as alignment and hairline frames, not as a printed column overlay.

## Motion rules

- Animate `transform`, `opacity`, and `clip-path` only. The gallery grayscale filter is the single allowed exception, and it is removed under reduced motion.
- Easing is `cubic-bezier(0.77, 0, 0.18, 1)`. No bounce, no elastic.
- One pinned section: the process. Do not pin the gallery.
- Lenis, pins, the custom cursor, the marquee, count-up, and any shader are off when `prefers-reduced-motion: reduce`. Keep a short fade.
- The custom cursor is hidden on touch.
- Magnetic pull never exceeds 8px.
- The preloader runs once per session and must not block the document from being real content underneath. No fake 3-second wait.

## Copy

The site is English only. Home uses the short lines under **Home voice** in `docs/content-inventory.md`. Prices, hours, phone, email, Instagram, and the WhatsApp message stay exact. The long story and founder letter are set on `/story` only.

The wordmark is lowercase `cocoa comes home`. The legal name is Cocoa Comes Home.

Do not import anything from `/reference`. Those boards are a private study of spacing and frames. Their pictures and their language never ship.

## Booking

- Fields: name, Indian mobile, email, products (multi-select), 6-digit pincode.
- `560xxx` is the first gate. The service polygon is the second. Outside the polygon, say we may not serve that area yet and offer the WhatsApp link. Do not drop the lead on the floor if she might still want it; store it and mark it out of area.
- Honeypot plus a rate limit. Validate on the server even though the client validates too.
- Email the owner. Always show a WhatsApp fallback.
- The prefilled WhatsApp URL is in the content inventory. Do not rewrite the message.

## Accessibility and performance

- Semantic landmarks, one `h1`, heading order, button versus link used correctly.
- `:focus-visible` is a 2px cocoa outline, offset 3px. Do not remove it.
- The menu and the lightbox trap focus, close on Esc, and restore focus.
- Contrast follows the design language. Mid grey is not body text.
- LCP image is the hero, prioritised, with a blur placeholder and a correct `sizes`.
- Target: Lighthouse 95 or better on mobile for performance, accessibility, SEO, and best practices. LCP under 2s. CLS near 0.
- No layout shift from webfonts. Use `next/font` with `display: swap` and a matched fallback size.

## SEO

Keep the current title and description intent from the content inventory. Ship `sitemap.ts`, `robots.ts`, an OG image, and LocalBusiness JSON-LD (Bengaluru, Mo–Su 08:00–19:00, price range ₹590–₹4,500). `/studio` is `noindex`.

## Content editing

Gallery images, prices, services, and story text come from Sanity when published, and from `content/site.ts` otherwise. Do not hard-code a price in a component. Do not leave a Sanity field as lorem ipsum.

## Do not

- Do not add a UI kit, a second accent, rounded corners, shadows, or gradient scrims.
- Do not import `/reference` into the app.
- Do not swap the real blouse photographs for generated fashion models.
- Do not add features that are not in `docs/plan.md` (cart, accounts, payments, a blog).
- Do not commit secrets. `.env` stays local. Document required variable names in `.env.example` only.
- Do not commit after a phase unless the phase gate in the plan is actually met, and do not commit unless the working agreement for that session includes commits. Phase commits use a clear message about why the phase exists.

## Phase order

Foundation, then static sections, then motion, then gallery map and pricing behaviour, then booking and CMS, then SEO, accessibility, performance, and deploy. Do not start a phase by tearing up the previous one. Screenshots at 390, 768, and 1440 before calling a visual phase done.
