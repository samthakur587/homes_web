# Design language — Quiet field

The current direction follows the pace of a studio site such as Lazy Eight: a near-white ground, small sentences, and the photograph as the large object. Bone stays warm. Cocoa stays the only accent. Copy, prices, and the studio photographs do not change. The BLANC study below is the earlier structural reference. Where it asks for poster-scale type or a hard ink frame, the quiet field wins.

# Design language — Warm Brutalism

The site is English, for Bengaluru, and original. BLANC is a Russian-language clothing shop used only as a private study of spacing, hairlines, type size, and square frames. Its photographs, models, screens, and words are never imported, never deployed, and never reconstructed. `/reference` is gitignored.

Home copy is short. One idea per block. The full founder letter lives on `/story`, not on the home page. Luxury comes from empty ground, large type, the studio’s own blouse photographs, and motion on every section. There is one pinned sequence: the process.

Source of structure: [BLANC — Brutalist Minimalism & AI Fashion E-Commerce](https://www.behance.net/gallery/258641621/BLANC-Brutalist-Minimalism-AI-Fashion-E-Commerce) (boards `00-cover` through `18`).

Source of temperature, language, and motion: Cocoa Comes Home. Bone, ink, and one cocoa accent. Real blouse photography stays.

Boards read: `00-cover` through `18`.

## What the boards actually do

BLANC is a poster system, not a card system.

- **Ground.** Near-white `#F2F2F2` or pure white for pages. Near-black `#161616` for inverted bands and the primary button. Five greys on the type board: `#F2F2F2`, `#8F8F8F`, `#7E7E7E`, `#292727`, `#161616`. No second hue. No gradients. No drop shadows on UI. Device shadows exist only in the case-study mockups; they are not part of the interface.
- **Type.** Two faces only. A wide ultra-bold display (labelled ACONY on board 07) for the wordmark and section titles, tracked tight, often cropped by the frame. Roboto Condensed regular/medium for navigation, form labels, and prices; bold/semibold for buttons and names. Everything else is that pair. There is no serif and no mono on the boards.
- **Labels.** Section indexes sit in square brackets, small, bold, wide-tracked: `[5] ГЛАВНАЯ СТРАНИЦА`, `[КАТАЛОГ]`. Breadcrumbs are one quiet line under the title. Prices sit on the same baseline as the product name, aligned to the opposite edge, in the condensed face.
- **Grid.** A strict column grid, shown by alignment rather than by printed column rules. Product cells are hard rectangles with a 1px border. Tiles mix sizes (a bag at 1 column, a look at 2) inside the same row. Gutters are tight and even. Page margin is generous and constant. Large empty fields are intentional, especially beside a single photograph.
- **Borders.** 1px, full strength, square corners. Inputs are underlines, not boxes. The primary action is a full-width filled rectangle. Dividers run edge to edge. Radius is zero on every UI element.
- **Images.** Hard crops. High-contrast black and white. Bodies and garments are cut by the frame. Photography is allowed to be larger than the column and to collide with type. No rounded masks, no soft vignettes, no colour.
- **Hover and UI states the boards imply.** Links are small caps. The active filter is an underline, not a pill. Hearts and bag are hairline icons. The submit button inverts: black fill, white type. Selected radios are filled circles. There is no elevation change on hover.
- **Motion.** The boards are still. The only “motion” is compositional: a diagonal repeating tape, a wordmark cropped as if mid-scroll, type used as architecture. Anything we animate has to feel like that — a page being revealed — and not like a product demo.

## Translation rules

When a BLANC habit and the brief disagree, the brief wins on colour, voice, and motion, and BLANC wins on structure.

| Decision | BLANC | This site |
| --- | --- | --- |
| Page ground | `#F2F2F2` | Bone `#F2EFE9` |
| Text | `#161616` | Ink `#0E0E0E` |
| Secondary text | `#7E7E7E` / `#8F8F8F` | Mid `#8A8782` |
| Accent | none | Cocoa `#5A3A2E`, used rarely |
| Display face | ACONY (commercial) | Inter Tight |
| Emotive words | none | Instrument Serif italic, one to three words |
| Meta, prices, indexes | Roboto Condensed | IBM Plex Mono |
| Photography | grayscale always | Hero in colour. Gallery rests grayscale and resolves to colour on hover |
| Serif | absent | Present, and only as the emotive interruption |

Cocoa is for hover fills, the active nav index, price figures, and the focus ring. It is not a background for sections and not a link colour at rest.

## Colour tokens

```css
--bone: #F2EFE9;
--bone-deep: #E7E2D8;   /* inset bands, form wells */
--ink: #0E0E0E;
--ink-soft: #2A2826;    /* inverted secondary text */
--mid: #6E6B66;
--line: #0E0E0E;
--line-soft: color-mix(in srgb, #0E0E0E 18%, transparent);
--cocoa: #5A3A2E;
--cocoa-deep: #3F281F;  /* cocoa hover */
--focus: #5A3A2E;
```

Contrast, checked against bone and ink:

- Ink on bone is far above WCAG AAA for text.
- Mid ships as `#6E6B66` so an 11px label on bone clears 4.5:1. The study value `#8A8782` is too light for small type. Never use mid for body copy.
- Cocoa `#5A3A2E` on bone is about 8:1. Safe for prices and for text on bone.
- Bone on cocoa is about 8:1. Safe for label text inside a cocoa hover fill.
- Bone on ink is the inverted row and the primary button.

No gradients. No shadows. Grain is an image treatment, not a background colour.

## Type

Three families, self-hosted with `next/font`. ACONY and Neue Montreal are commercial and are not used.

- **Display — Inter Tight**, weights 500 and 700. Hero and section titles. Tracking `-0.045em`. Line-height `0.88` at display sizes, `0.92` at section sizes. Left aligned. Lowercase for the wordmark (`cocoa comes home`), because that is how the live brand is set. Sentence case for headlines. Never all-caps at display size; caps are reserved for mono labels.
- **Emotive — Instrument Serif italic**, weight 400. Drops into a display line for one to three words (`convenient.`, `Zero hassle.`, a single word in the founder quote). Same size as the surrounding display, or one step down. No bold italic. No serif body paragraphs.
- **Meta — IBM Plex Mono**, weights 400 and 500. Indexes, kickers, prices, nav, form labels, the marquee, button labels. Tracking `0.14em` when uppercase, `0` for prices. `font-variant-numeric: tabular-nums` on prices and the preloader counter.
- **Body — Inter Tight**, weight 400, tracking `0`, line-height `1.5`, measure `62ch`. Long reading (story, founder, privacy) uses this, not the serif.

### Fluid scale

| Token | Size | Use |
| --- | --- | --- |
| `--text-display` | `clamp(4.25rem, 11vw, 10.5rem)` | Hero headline, preloader wordmark |
| `--text-section` | `clamp(2.75rem, 6vw, 5.5rem)` | Section titles |
| `--text-title` | `clamp(1.75rem, 3vw, 2.5rem)` | Step titles, service names |
| `--text-body` | `clamp(1.0625rem, 1.15vw, 1.2rem)` | Paragraphs |
| `--text-small` | `0.9375rem` | Supporting lines, form help |
| `--text-label` | `0.6875rem` | Mono kickers, indexes, nav |
| `--text-price` | `clamp(0.875rem, 1vw, 1rem)` | Mono prices |

Big numerals in the process (`01`) use `--text-display` in Inter Tight 500, not the mono, so they can morph scale without looking like code. The mono index beside them stays `--text-label`.

## Spacing

Base unit 4px. The scale is `4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 160`.

- Page gutter: `clamp(1rem, 3vw, 2.5rem)`.
- Section padding block: `clamp(4.5rem, 9vw, 8.5rem)`.
- Gap inside a section: 24px on small screens, 32px from 768px.
- Stack of a kicker over a title: 12px.
- Title to paragraph: 24px.
- Paragraph to paragraph: 16px.
- Hairline sections touch. Padding lives inside the section, never as a margin that breaks the rule.

Vertical rhythm is tighter than a marketing template and looser than an app. If a section feels “filled in,” remove an element before shrinking the type.

## Grid

12 columns. Column gap `clamp(0.75rem, 1.2vw, 1.25rem)`.

The grid is visible the way BLANC makes it visible: every image sits in a 1px frame, sections are separated by a full-bleed 1px rule, and type locks to column edges. We do not draw a persistent 12-column overlay behind the page. That reads as a wireframe and fights the photographs.

Breakpoints, mobile first:

- `0–767` — 4 columns. One image per row in the gallery, with an occasional full-bleed. Nav collapses to the wordmark and a menu button.
- `768–1023` — 8 columns. Gallery becomes a 2-up mix.
- `1024–1439` — 12 columns. Asymmetric splits (5/7, 7/5, 4/8).
- `1440+` — 12 columns, max content width `1440px`, centred. Full-bleed rules and the marquee still run to the viewport edge. Hero type may bleed to the gutter but not past the max width.

Asymmetry is the default for story, founder, services, and the hero. Centred stacks are reserved for the preloader and the booking success state.

### Section anatomy

Every home section uses the same chrome:

1. A full-bleed hairline at the top.
2. A mono kicker: index, then a label. `01  —  The process`.
3. The display title, with at most one serif italic.
4. The content, locked to the grid.
5. No section has a card, a tinted panel, or an icon row. The map is the one exception: it is a framed rectangle, still square, still 1px.

## Borders, surfaces, controls

- `--rule: 1px solid var(--ink)` for section edges, image frames, table rules, the primary button outline.
- `--rule-soft: 1px solid var(--line-soft)` for table row dividers at rest and for the mobile menu item rules.
- Radius: `0` everywhere, including inputs, buttons, the lightbox, the menu, and the WhatsApp control.
- Inputs: mono label above, 1px underline, no box, 48px hit height. Error state replaces the underline with cocoa and adds a mono message beneath. No red.
- Primary button: ink fill, bone type, square, full width of its column. Hover fills cocoa; the label slides up and the duplicate slides in from below (`translateY`, 0.35s). Focus is a 2px cocoa outline, offset 3px.
- Ghost button: transparent, ink type, 1px ink border. Hover inverts to ink fill and bone type.
- Focus: `:focus-visible` only, 2px cocoa, offset 3px. Never remove the outline.
- Selection: bone text on ink.

## Image treatment

- Hard crop. `object-fit: cover`. No radius, no shadow, no gradient scrim.
- A fixed grain overlay, a small repeating PNG, on the hero photograph only, at about 7% opacity, `mix-blend-mode: multiply`, `pointer-events: none`. Gallery and process frames stay clear of grain so the garment stays readable.
- Gallery and process images: `filter: grayscale(1) contrast(1.05)` at rest. Hover or focus-within animates grayscale to `0` over 0.6s. The frame stays put; only the image’s filter and a `scale(1.03)` on the inner image move. Parent is `overflow: hidden`.
- Hero photograph stays in colour. It is the garment. A fully grey hero would hide the thing being sold. Grain still applies.
- Lightbox uses the colour original. No grayscale inside the lightbox.
- Alt text describes the garment (neckline, fabric, colour), not “gallery image”.

Real assets from the live site, to be optimised into `/public` during phase 2: 20 gallery stills (`Gallery-img-1.png` … `Gallery-img-20.png`), `hero-desktop.png`, `hero-tablet.png`, `our-story.jpg`, `what-we-offer-1-e1774160203629.jpg`, and the current logo bitmap (reference only; the live wordmark is reset in type).

## Motion

BLANC does not animate. The motion spec below is the brief, tuned so it never fights the poster layout. Animate only `transform`, `opacity`, and `clip-path`, with two exceptions: a silk highlight drawn in a canvas over the hero photograph, and one butterfly that flies the home page. Nothing else. No layout properties, no blur, no filter animation except the gallery grayscale (that one filter is allowed because it is the image treatment; it is disabled when `prefers-reduced-motion: reduce`).

Easing: `cubic-bezier(0.77, 0, 0.18, 1)`. No overshoot, no bounce. Magnetic pull is capped at 8px.

Durations: 0.15s (state), 0.35s (hover), 0.6s (reveal), 0.9s (curtain).

`prefers-reduced-motion: reduce` disables Lenis, ScrollTrigger pins, the silk shader, the butterfly, the custom cursor, marquee movement, and count-up. Reveals become a 200ms opacity fade. The page is fully usable with no motion.

### Inventory

1. **Preloader.** Wordmark set in display type, lines masked. A mono counter runs 0–100, tied to font and hero image decode, not a fake timer. Then a clip-path curtain (ink, then bone) wipes upward and the hero is already underneath. Plays once per session.
2. **Hero headline.** Line-by-line mask reveal (`overflow: hidden` on each line, inner span from `translateY(110%)` to `0`).
3. **Step rail.** `Pickup — Design — Stitch — Deliver`. Mono, with rules between steps. Steps light from mid to ink in sequence after the headline.
4. **Hero image.** It fills the first screen under the sentence. While it stays there, scroll scales it to 1.08 and drifts it up. Then the page moves on. A silk highlight rides the cloth: bone and cocoa only, drawn after the photograph has painted. The photograph stays the picture. The shader and the drift are removed when reduced motion is set or WebGL is missing.
5. **Marquee.** `NOW SERVING BENGALURU ◇` in mono, between two hairlines. Base speed is slow. Scroll velocity speeds it up and eases back. Pauses when off-screen. Reduced motion: static, duplicated only as far as the line needs to be readable.
6. **Process.** The one pinned section. Scroll progress maps to steps 01, 02, 03. The numeral crossfades and slides; it does not spin or bounce. The supporting image swaps with a clip. Copy beside it fades. Unpin and stack the three steps under 768px, and whenever reduced motion is set.
7. **Gallery.** The garments stick under the nav and stack. Each card scales to 0.92 as the next one slides over it. Transform only. It is not a second pin. Reduced motion: a plain column.
8. **Lightbox.** Shared layout animation from the clicked frame to a full-viewport bone stage. Keyboard: Esc closes, arrows move. Swipe on touch. Focus moves into the dialog and returns to the trigger.
9. **Pricing.** Rows are hairline-separated. Hover and focus invert the row to ink with bone type. Prices count up once, the first time the table enters, using tabular nums. Reduced motion: final numbers immediately.
10. **Story quote.** Words in the founder pull-quote shift from mid to ink as they cross a scroll band. The rest of the story is static.
11. **Buttons.** Label slide-swap on hover. Primary buttons are subtly magnetic on fine pointers (8px max). No magnet on touch.
12. **Cursor.** An 8px dot. It never grows a label. Hidden on touch and when reduced motion is set.
13. **Route change.** A 1px-feel curtain: a bone panel wipes in clip-path, the new page fades. Scroll resets to top. No shared element across routes except the wordmark, which holds its position.
14. **Scroll progress.** A 2px ink bar at the top of the viewport on the home page. It is `scaleX` on a fixed element, transform-origin left.
15. **Butterfly.** One, on the home page only. Forewings, hindwings, a body, and antennae. The wings fold around the body. Markings are cream and cocoa. It follows the scroll from the hero photograph to the booking button, and it drifts away from the pointer. It does not take clicks. Hidden under reduced motion and while the menu or lightbox is open.

## Hover, press, and rest

- **Image frame.** Rest: grayscale, grain, 1px ink frame. Hover: colour returns, inner image scales to 1.03. The frame does not change colour.
- **Text link.** Rest: ink, no underline, or a soft underline on inline story links. Hover: underline grows from the left via `scaleX`. Active: cocoa.
- **Nav link.** Mono. Rest: mid. Hover and current: ink, with the index in cocoa.
- **Pricing row.** Rest: bone, ink type, soft rule. Hover: ink ground, bone type, price in bone. The cursor does not need a label here.
- **Button.** As above. Press: `scale(0.98)`.
- **WhatsApp.** A 48px ink square, bone glyph, fixed to the bottom-right inside the gutter. Hover fills cocoa. It is not a green circle. The brand green is a second accent and breaks the palette. The tap target stays 48px.

## What we will not borrow

- AI models, black latex editorials, or a giant cropped `BLANC` letterform with figures standing in it. Our hero is the real blouse and the line drawing that already explains the cut.
- A shopping cart, filters for size and colour, or a gift card. This is a booking site.
- Diagonal repeating tape. The horizontal marquee is enough.
- Device mockups, soft shadows, pill buttons, rounded cards, icon libraries, and stock illustrations.
- A visible debug grid across the whole page.

## Open readings

These are the places the boards and the brief can be read two ways. The plan states a recommendation for each. Nothing in phase 1 should hard-code the opposite reading.

1. Hero colour versus full grayscale.
2. Masonry frames versus a horizontal scroll-jack.
3. Structural hairlines versus a printed 12-column overlay.
4. Typographic wordmark versus the current logo bitmap.
5. Ink WhatsApp square versus the green circle on the live site.
