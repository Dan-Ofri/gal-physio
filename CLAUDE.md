# Gal Ofri Physiotherapy — CLAUDE.md

Marketing site for Gal Ofri, a licensed physiotherapist (B.P.T) in Tel Aviv. Astro 7 + Tailwind v4 + TypeScript, fully Hebrew, RTL. Static, no backend, no CMS — content lives in code.

## Mobile-first priority

**Confirmed with the site owner: most visitors arrive on a phone.** Mobile is not a secondary breakpoint checked after desktop — it is the primary experience. This applies to every layer: layout and spacing, tap target size, copy length, image weight/loading strategy, animation cost on lower-end devices, and the contact form's usability with an on-screen keyboard open. When reviewing or building any UI, check mobile first. `screenshots/capture.mjs` captures **mobile by default, before desktop** (390×844, iPhone-class viewport, run first in the script's loop) — always look at the `mobile-*.png` files, not just `desktop-*.png`.

## Stack & structure

- **Astro 7** (`.astro` components/pages), **Tailwind v4** via `@tailwindcss/vite` (config lives in `src/styles/global.css` under `@theme`, not a `tailwind.config.js`), strict TypeScript.
- Path aliases (`tsconfig.json`): `@components/*`, `@layouts/*`, `@styles/*`, `@data/*`, `@assets/*`. Use these, not relative `../` chains; `src/` has none left.
- `src/data/site.ts` is the single source of truth for site-wide facts — phone, WhatsApp link, address, opening hours, socials, OG image. Never hardcode these values in a component; import from `@data/site`.
- `src/components/` — one component per section (`Hero`, `About`, `Services`, `Quote`, `Testimonials`, `FirstVisit`, `Contact`, `Nav`, `Footer`, `SEO`). `src/layouts/BaseLayout.astro` wraps every page and owns the `<html lang="he" dir="rtl">`, skip-link, and scroll-reveal `IntersectionObserver` script.
- `src/pages/` — `index.astro` plus standalone pages: `faq` and the legal ones (`privacy`, `accessibility`, `cancellation`).
- `scripts/` — repo maintenance, not site code: `check-tidy.mjs` (the CI check behind "Housekeeping" below), `prune-screenshots.mjs`, and `screenshots-layout.mjs`, the one definition of what `screenshots/capture.mjs` writes.

## Design system (`src/styles/global.css`)

- **Typography is a pair, not one family**: `--font-sans` (Assistant) for UI and running text, `--font-heading` (Rubik) for every heading. Both are self-hosted via fontsource. Rubik is loaded **Hebrew-subset only**, with a hand-written `@font-face` in `global.css` rather than the package's stylesheet — the H1's comma is a Latin-range character, so importing every subset made LCP wait on a Latin font file to render one glyph. Latin digits and punctuation in headings fall back to the sans stack on purpose. Don't "fix" this by switching to the package's default `@import`, and re-measure before adding a font `preload`: preloading helped only once the Latin file was gone, and hurt before that.
- Brand palette is **bright tangerine on warm graphite** (`--color-teal-*` is the primary scale — the name is legacy, it is not teal). Rebuilt Sep 2026 after the practitioner rejected the previous peach-orange scale as "orange-brown-red".
- **`--color-teal-*` is a ramp of roles, not of one hue, and 600/700/800 are deliberately not orange.** The old scale read as rust because its deep steps carried headings, links and the CTA, and an orange dark enough to hold white text at 4.5:1 is rust by definition — `#c2410c`, the shallowest one that passes, sits at H17°/V76°, which is the same coordinates as the `#be4a1e` that was rejected. There is no hue fix; the roles had to separate. So 50–500 are decorative tangerine fills, 600 (`#44403c`) is body ink, 700 (`#292524`) is the heading graphite and 800 (`#1c1917`) the darkest step, kept for link hover and the skip-link surface. 700 was `#1c1917` too until Oct 2026, when the logo moved to warm stone and the near-black headings under it read as the heaviest thing on the page; `#292524` is the softest step that keeps headings visibly darker than body text and every pairing at AAA. Don't take it to `#44403c`: headings would then be the colour of running text. Every heading takes `text-teal-700`, card and step titles included: those carried `text-neutral-900` (`#1f1714`) until Oct 2026 and, once 700 was softened, ended up darker than the section heading above them, with the footer name turning lighter on hover. The ~50 `text-teal-700` call sites across the components and policy pages are why the names stayed.
- **The load-bearing rule: orange never carries small text, and never carries meaning alone.** `--color-teal-500` (`#f97316`) is 2.70:1 on the page background — under 4.5:1 for text _and_ under 3:1 for a UI boundary. It is a fill: discs, rules, dots, icon backgrounds. The single exception is `--color-brand-amber` (`#e36501`, 3.30:1 on the page, 3.11:1 on the darkest pixel of the hero glow behind the mobile H1), allowed on display type at 24px+/18.66px+bold and on the focused-field border, both of which are 3:1 thresholds. Don't reach for it anywhere else. It carries tangerine's own hue (OKLCH h≈48°), darkened only as far as the glow requires; the old `#ea580c` was about as light but leaned red (h≈41°) and read as a third orange. If the hero glow changes, re-measure the H1 against the rendered background, not against the token.
- Because no text is orange any more, the light sections carry their brand colour through two primitives — `.heading-rule` (a tangerine bar under a section heading, `+ .heading-rule-start` where the heading is start-aligned rather than centred) and `.eyebrow` (an ink label with a tangerine dot) — plus a handful of fills. Strip those and the page renders as graphite on cream with no palette at all; that is what happens if you only swap tokens and skip the placement. Both put the colour in a pseudo-element rather than in the text, which is what keeps them on the right side of the rule above. Apply them to **every** section: the first pass put `.heading-rule` on Services and Contact only, and About and Testimonials read as a monochrome break in the scroll until someone noticed.
- `--color-navy-900` (`#14100e`) is **faintly warm on purpose**. It overlays a sunlit clinic photo in `Contact.astro` and `Quote.astro`; a fully neutral ink leaves the warm room showing through as flat grey, which looked worse than the brown it replaced. Verified by rendering both, not by reading the hex.
- **The two overlays differ on purpose: `/64` in Quote, `/76` in Contact** (both were `/84` until Oct 2026, when the owner found them too dark). Each is set by its smallest text, measured against the brightest pixel behind every glyph, not against an average: Quote's text is all display size (3:1) and holds 5.73:1, while Contact carries 12px `white/85` labels (4.5:1) and holds 6.16:1. Contact's floor is `/70` (5.22:1); the gap is kept for the photographer's edit, which will likely be brighter. **When the edited photos replace these, re-measure both before touching the numbers**: a brighter photo lowers every figure here, and the overlay is the only thing holding them. Don't "unify" the two values either; matching numbers over photos of different brightness don't produce matching darkness.
- `.btn-primary` is a **flat apricot** (`--color-teal-300`) pill with a graphite label (8.99:1), not a gradient. It was a graphite pill with a tangerine glow until Oct 2026, when the owner found it too loud — the heaviest mass on the phone screen, competing with the headline. The label stays graphite, so orange is still only a fill. It is flat partly for looks and partly so axe-core can evaluate it: it reports a gradient background as `incomplete` and checks nothing, which is why the old rust CTA was never actually covered by `accessibility.spec.ts`. Don't reintroduce a gradient there without checking what the suite then stops seeing.
- Every text color choice in this file has a WCAG contrast ratio commented next to it (e.g. `16.86:1 on warm white ✅`). When introducing a new text/background pairing, verify contrast and comment it the same way — don't guess.
- Reusable primitives already exist: `.btn-primary`, `.btn-secondary`, `.section-padding`, `.container-prose`, `.form-input`/`.form-label`/`.form-error`. Reuse these instead of rebuilding button/section styles inline.
- Motion: `.reveal-init`/`.reveal-in` (scroll-triggered fade-up, wired in `BaseLayout.astro`) and `--animate-fade-up`/`--animate-fade-in`. Every animation must have a `prefers-reduced-motion: reduce` fallback — follow the existing pattern in `global.css`, don't add motion that bypasses it.
- `:focus-visible` is styled globally — never add `outline: none` without an equivalent replacement.
- **The hero's two decorative discs are not a first-paint cost worth removing.** `blur-[140px]` over 640px and `blur-[120px]` over 480px look like an obvious target. Baking them into the radial gradients they mathematically resolve to — profile sampled numerically, output pixel-identical at a max channel diff of 4/255 at 390×844 — measured _slower_: FCP 3080ms against 2848ms, LCP 3228ms against 2876ms, six interleaved runs at 1.6 Mbps with a 6× CPU slowdown, no overlap between the ranges. A blur samples a small source and composites it; the equivalent gradient evaluates 17 stops across a box grown by 3σ on every side, 1480px square, which is the larger job. Leave them. The two figures are comparative only, from a local server that did **not** compress: treat the delta as real and the absolute numbers as meaningless. Vercel serves the CSS brotli'd at 9.3kB, not the 58.8kB on disk, and Lighthouse mobile against the live site reports FCP 1.3s / LCP 1.8s, both scoring 98.
- **Never put an `animation-delay` on an element that could be the LCP candidate.** `--animate-fade-up`/`--animate-fade-in` use `animation-fill-mode: both`, so the element holds `opacity: 0` for the whole delay — and Chrome permanently disqualifies an element that was invisible at its first paint from ever becoming an LCP candidate. The hero photo carried `[animation-delay:0.55s]` and was therefore never measured at all: reported LCP was the 3.5k nav logo, not the 88k photo, which made the number look ~600ms better than the page deserved. Removing the fade does not change when the photo arrives (1489ms against 1557ms, same file); it only lets the metric see the right element. Below-the-fold reveals (`.reveal-init`) are unaffected, since an LCP candidate has to be in the viewport. The mechanism is what matters here, not the millisecond figures, which came from the same uncompressed local harness; verify any claim of this kind against Lighthouse or PageSpeed on the deployed URL, never against `npm run dev` or an ad-hoc static server.

## Icons

Two families on purpose, and an audit keeps proposing to collapse them into one. Do not.

- **Line icons are Lucide/Feather** — 24-unit viewBox, `fill="none"`, `stroke="currentColor"`, round caps and joins. The four policy/FAQ pages ended on a Heroicons v1 Home until Sep 2026; its 1px arc corners read visibly softer than everything around it. If you add a line icon, take it from Lucide.
- **Brand marks are the official Simple Icons silhouettes** (`fill="currentColor"`): WhatsApp, Instagram, Waze, Google Maps. **Never swap one for a generic outline equivalent** to "match the line icons." Waze was a generic navigation arrow once and was reverted — that arrow is a send/compass glyph and nothing about it says Waze — and redrawing these marks also breaks the brands' own usage guidelines. Confirmed with the site owner: recognisability is the point.
- **The "solid brand marks look heavier than the line icons" objection has been measured and is mostly false.** Each glyph rendered alone at 200×200, black on white, mean ink coverage including antialiasing: Google Maps **35.0%** vs Waze **24.1%**, Instagram **42.0%** vs WhatsApp **33.6%**. Both pairs run _opposite_ to the intuition, because Simple Icons glyphs are silhouettes with knocked-out counters, not the four-colour consumer logos people picture. The only real gap is the stroked phone (**23.6%**) against WhatsApp (**33.6%**), 1.43x, which is inherent to stroke-versus-fill and is the price of the official mark. Re-measure before reopening this; do not argue it from the `fill=` attribute or from memory of the logos.
- Balance already comes from **shared containers**, not from matching the glyphs: the footer socials and the nav WhatsApp sit in identical `h-11 w-11` circles, Waze and Google Maps in matched bordered pills, and the sticky bar pairs each icon with a text label in a 50/50 split.
- **`stroke-width` is normalised by rendered pixels, not by the attribute.** It lives in the 24-unit viewBox, so thickness is `stroke-width x px/24`. Icons land in a narrow rendered band, roughly **1.3–1.7px**, which means the attribute scales with the box: 2 at 20px and 16px, 2.5 at 14px, 3 at 12px, 1.5 at 32px. Flattening every icon to `stroke-width="2"` looks like consistency and produces the opposite — it would thin the 14px qualification badges in `About.astro` to 1.17px, turn the 12px cancellation marks into 1px hairlines, and leave the 32px success check in `Contact.astro` heaviest on the site at 2.67px. The small-icon exceptions carry comments saying so.

## Content & language rules

- All user-facing copy is Hebrew. RTL is the default direction — use logical CSS properties (`start`/`end`, `ps-`/`pe-`, `ms-`/`me-`) not `left`/`right` physical properties, matching the existing `focus:start-4` pattern in `BaseLayout.astro`.
- This is a healthcare-adjacent business (physiotherapy). Keep medical claims modest and accurate — no diagnostic or treatment-outcome guarantees in marketing copy.
- **Never select the testimonial cards, or anything else the scripts drive, by tag name.** `Testimonials.astro`'s dot observer used `article[id^="testimonial-card-"]`; the cards became `<div role="listitem">` when the list roles were fixed, the selector went quiet rather than throwing, and the pagination dots sat grey and equal-width at every scroll position for anyone who did not look. Key on the id or a class the markup owns. Guarded now by "the pagination dot follows the card on screen" in `e2e/homepage.spec.ts`.

- `jsx-a11y` lint rules run on `.astro` files — accessibility is enforced, not optional. Every photo on the site is a real one from the October 2026 clinic shoot (`src/assets/photos/`); never bring stock or AI imagery back.

## Commands

```
npm run dev           # astro dev, localhost:4321
npm run build          # astro build
npm run lint / lint:fix
npm run format / format:check   # prettier, incl. prettier-plugin-tailwindcss (class sorting) — run before committing
npm run check:tidy     # repo hygiene, runs in CI — see "Housekeeping"
npm run check:csp      # after a build: every inline script is allowed by the policy in vercel.json, runs in CI
npm run clean:shots    # prune screenshots/ topic folders untouched for 30 days (capture.mjs runs it too)
npm test               # Playwright e2e (stop any `npm run dev` on 4321 first)
```

## Design skills (installed)

`.claude/skills/`, `.claude/agents/`, and `.agents/` are git-ignored (vendored, reinstallable — see below); `PRODUCT.md` and `skills-lock.json` are the committed, human-authored/reproducible parts.

- **`impeccable`** (pbakaus/impeccable) — design/QA skill with ~24 subcommands (`audit`, `critique`, `polish`, `animate`, `typeset`, `layout`, …) plus a deterministic anti-"AI slop" detector (generic cream/terracotta palettes, SaaS-card kits, template chrome, etc.). Installed a `PostToolUse` hook (fast detector after every `Edit`/`Write` on UI files) and a `Stop` hook (full pass) in `.claude/settings.local.json` (machine-local, git-ignored — reinstall with `npx impeccable install` on any new checkout/machine). `PRODUCT.md` at repo root is already written (ran `/impeccable init`) — it records confirmed audience/voice/constraints and records the confirmed audience, voice, positioning (Gal confirmed her differentiator in Oct 2026) and constraints. `/impeccable live` gives a live in-browser variant-picking mode against the dev server — prefer it over extending `screenshots/capture.mjs` for iterating on one section's look.
- **`frontend-design`** (Anthropic's official `anthropics/skills`) — shorter, principle-based guidance for avoiding templated/generic AI design defaults. Complements Impeccable rather than duplicating it.
- **Emil Kowalski's animation skills** (`emilkowalski/skills`, 38k★) — installed a curated 7-of-13 subset relevant to this site (not the full pack, to avoid context bloat): `animate`, `review-animations`, `improve-animations`, `find-animation-opportunities`, `emil-design-eng`, `apple-design`, `mobile-native`. Skipped the React/Expo/Swift-specific ones (`ask-sonner`, `animate-expo`, `write-swift`, `pick-ui-library`) since this site has no React. Use `animate` when building new motion, `review-animations`/`improve-animations` to audit what exists (currently `--animate-fade-up`, `--animate-fade-in`, `.reveal-init`/`.reveal-in` in `global.css`), `mobile-native` given this is a mobile-heavy marketing site. Reinstall/update with `npx skills@latest experimental_install` (reads `skills-lock.json`).

## Source images in `src/assets`

Every photo the site uses is in `src/assets/photos/`, named by role (`hero.jpg`, `about.jpg`, `service-ortho.jpg`, …), and nothing else lives in `src/assets`. They are full-resolution frames from the October 2026 clinic shoot, before the photographer's edit. When the edited set arrives, overwrite each file under the same name: no code changes, but re-check the crops (next section), because a re-framed photo shifts the subject.

These ~1 MB JPEGs at 4000×6000 look like obvious optimisation targets. They are not; each idea was measured against what Astro actually ships (`dist/_astro/*.webp`, pixel-by-pixel at every variant):

- **Don't convert a source to WebP.** libvips takes a scale-on-load fast path for WebP input, using libwebp's rescaler instead of lanczos3, and nothing in the file can opt out of it: down to 33 dB PSNR on the largest service-card variant. JPEG's shrink-on-load costs 0.1 dB here; PNG has no such path.
- **Don't pre-shrink.** Full resolution beat the photographer's 1067px web set by 3–4 dB on the large variants and gives the backgrounds real 1440/1920 variants. Resizing by width alone is also a trap: `object-cover` crops to a different aspect than the source's, so the height needed is larger than `widths={[…]}` implies, and a naive resize once silently turned an 1100×825 variant into 1100×600.
- sharp's `png({ effort: … })` turns on palette quantisation, which is lossy. It looks like a lossless knob and is not.

A file nothing imports does not belong here even though it costs nothing at runtime; that is exactly how 25 orphans and ~57 MB piled up by Oct 2026. Move it to `../GalOfriPhysiotherapy-source-assets/` (its README has the rules) and delete it. `npm run check:tidy` fails on an orphan.

**No source over 3 MB** (also `check:tidy`). Deleting a file does not take it out of git history, so the only cheap moment to stop a heavy one is before its first commit; the 7–9 MB placeholder PNGs are still in `.git` and will stay there, because rewriting history to drop ~57 MB would break every commit hash these docs cite. When the photographer's edits arrive, export them as JPEG at full resolution and quality 85–90, which is plenty, since Astro re-encodes every variant anyway. Measured on two shoot frames re-encoded with sharp: 1.1–1.35 MB at 85–90, ~1.7 MB at 95, ~3.5 MB at 100, so the ceiling stops exactly the quality-100 export. An export from RAW keeps detail these camera JPEGs had already lost and can come out larger; if one trips the ceiling at 90, step down to 85 rather than raising the limit.

The same applies to `public/`, which is not an archive — every byte in it is served from the CDN at a guessable URL whether or not anything links to it. The header's wordmark was cropped down to `public/logo-compact.svg` in Sep 2026, and the full `public/logo.svg` it came from was moved out to `../GalOfriPhysiotherapy-source-assets/logo/current/logo.svg` (that folder's `README.md` catalogues the designer's originals and drafts beside it) rather than left to ship unreferenced. Restoring it needs no copy of the file, only `git show f244434:public/logo.svg > public/logo.svg`.

**`public/logo-compact.svg` is a deliberate re-trace, not the designer's file, and its lines are thickened on purpose.** Until Oct 2026 it was an auto-trace of a 2025 PNG: straight segments where the drawing has curves, polygon spine dots, rust fills from the rejected palette. It is now traced with potrace from the designer's 2784px master, recoloured (ring and hand outline `--color-teal-500`, everything else `--color-teal-600`). The figure and letters were graphite `--color-teal-700` until Oct 2026, when Gal found the near-black too hard against the orange; warm stone was chosen over mocha, navy, petrol and chestnut because the site already uses it for body text, so the mark got lighter without introducing a colour the page lacks. The headings stayed graphite: moving them to `--color-teal-600` too would leave them the same colour as running text. The palm is filled with `--color-teal-200` (`#fed7aa`), the light peach of the site's card and ring borders, so the mark repeats the site's split: tangerine for lines, a peach fill for surfaces. It was the primary button's `--color-teal-300` apricot until Oct 2026; Gal chose the lighter one knowing it sits at 1.30:1 against the page (against the apricot's 1.63:1), so at the header's 56px it reads as a tint more than a solid. Don't "fix" that back without asking her. In the trace the palm is a hole in the tangerine path, and the fill is a separate path painted underneath it by `logo/scripts/fill-hand.mjs`; a fresh trace comes out hollow until that runs. The hollow version is in `logo/previous-2026-10-hollow-hand/`. The drawing, but not the letters, is grown by about 3 user units per side, because at the header's `h-14` the original lines render at ~0.8px, under the 1.3–1.7px every icon beside it sits at. Don't "restore" the thinner lines, and don't redraw the figure: the owner chose this exact drawing over a clean redraw and a new mark. The original-weight master is in `../GalOfriPhysiotherapy-source-assets/logo/current/`, the script that produced both in `logo/scripts/`, and its source PNG in `logo/original-2025-12/`.

**Every icon in `public/` is generated from one definition** by `logo/scripts/build-icons.mjs` in the source-assets folder: the logo's G as one clean round stroke (a wide ring open at the upper right, crossbar on the centre line, round ends), cream on a `#fb923c` → `#ea580c` tile (`--color-teal-400` to what `--color-brand-amber` was until Oct 2026; the token has since moved to `#e36501`, and the icons were left as they are). Regenerate rather than edit a PNG by hand. It went through three rounds in Nov 2026, so don't reopen it from memory. A bare chunky G looked like a generic app letter (the owner saw Groupon in it). A version cut from the logo's traced ring and hand, thickened, was rejected by the practitioner and was fragmented and light at tab size. The figure cannot be used at all: its drawing is an open line, filling it into a silhouette lost the head, and a hand-drawn stick figure was mush at 16px. The shipped weight (13 on a ring of radius 30) came from a rendered comparison, in real 16/32px tabs on light and dark: 11 thins out, 15 drifts back to the old chunky letter. The superseded scripts are kept in the source-assets folder as `logo/scripts/build-icons-2026-10-bold-g.mjs` and `logo/scripts/build-icons-2026-11-ring-hand.mjs`. The set is the minimal modern one: `favicon.ico` (16+32, the file browsers and crawlers request unprompted), `favicon.svg`, `apple-touch-icon.png` (full bleed, iOS rounds it), `android-chrome-192/512` (rounded, manifest `any`) and `icon-maskable-512.png` (full bleed, manifest `maskable`). The separate 16/32 PNGs are gone on purpose. The favicon is a filled tile, not a bare glyph, because the old graphite G vanished on dark browser tabs; that is also why it needs no dark-mode variant. `theme-color` is the single page background `#fffaf5`: the site has no dark mode, and the old dark value painted a black browser bar over a cream page.

### Setting both `width` and `height` crops at build time, silently

Passing **both** `width` and `height` to `<Image>` makes Astro's sharp service
resize with `fit: cover` and `position: centre` (see
`astro/dist/assets/services/sharp.js`), so the file the browser receives is
**already cropped to that aspect**. Any `object-position` in the class list then
has no excess left to position and does nothing. There is no warning: the page
just quietly shows a centre crop.

This bit twice with the placeholder photos, because almost every source here is
a tall portrait (2:3) pulled into a square or 4:3 slot: About asked for
`object-top` and got a centre crop that sliced the top of Gal's head off, and
Hero's `object-[center_18%]` did nothing at all. A percentage has **no**
build-time equivalent - `position` only takes named values (`top`/`centre`/
`bottom`, plus `attention`/`entropy`), and the percentage is measured against
the full image, so the arithmetic only closes if the whole portrait ships.

Today that applies to `Hero.astro` (`object-[center_40%]`), `About.astro`
(`object-[center_45%]`) and two of the three service cards in `Services.astro`
(62% and 40%; the third is `object-center`). All four ship without `height`.
`Services.astro` derives `height` from `imagePosition`, so a card that moves to
or from `object-center` picks the right mode by itself.

Rules of thumb:

- If the class list has an `object-position` other than the default, the shipped
  image **must not** be pre-cropped to the display aspect - drop `height`.
- If it is plain `object-center`, `width` + `height` is correct and cheapest,
  because centre matches sharp's default. That is why Quote, Contact and the
  service cards are fine as they are.
- If it is exactly `object-top` or `object-bottom`, keep both and pass the
  matching `position`.
- Verify by rendering, not by reading: the dev server applies the same
  build-time crop, so this cannot be caught in devtools. Screenshot the
  `<figure>` itself - `screenshots/capture.mjs` anchors to section tops, and on
  mobile the About and Hero photos sit outside that frame.

The photos are the unedited shoot frames. When the edited ones replace them,
re-check every percentage above by rendering: a percentage tuned to one framing
crops a re-framed photo just as badly, and the symptom looks identical.

## Visual QA

`screenshots/capture.mjs` drives headless **Puppeteer** against a running `npm run dev` server, scrolls to each section (`#services`, `#about`, `#quote`, `#testimonials`, `#first-visit`, `#contact`, `footer[aria-label]`; the list is in `scripts/screenshots-layout.mjs`), and screenshots each at two viewports — **mobile (390×844) first, then desktop (1440×900)** — into `screenshots/mobile-*.png` and `screenshots/desktop-*.png`.

- After any visual/layout change, start the dev server, run `node screenshots/capture.mjs`, and actually look at the resulting PNGs (via Read) before calling the change done — check `mobile-*` first per the mobile-first priority above, not just `desktop-*`.
- `capture.mjs` is tracked source (real tooling); the PNGs they generate (`screenshots/*.png`) are git-ignored output, and excluded from Claude's own context via `.claudeignore`.
- **The top level of `screenshots/` belongs to `capture.mjs` and nothing else.** Its sixteen files are overwritten every run, so that directory never grows. Every other render — variant sweeps, transition frames, candidate comparisons — goes in a subfolder named after what is being investigated (`header/`, `cta/`). **Those folders expire**: one untouched for 30 days is deleted the next time `capture.mjs` runs, so anything worth keeping goes to `../GalOfriPhysiotherapy-source-assets/` instead. `screenshots/README.md` has the full convention. Ad-hoc measurement scripts are named `.<name>.tmp.mjs` and deleted when done.
- For interactive iteration on a specific section's design (not just a static check), prefer Impeccable's `live` mode over extending `capture.mjs` — it already does real-browser, HMR-backed variant iteration; don't reinvent that in the Puppeteer script.

## Housekeeping

The repo was tidied in Oct 2026 after it had drifted for months: 25 of 32 files in `src/assets` imported by nothing (~57 MB), 126 MB of renders in `screenshots/` with ten loose at the top level, six finished plans in `plans/`, and a CLAUDE.md section defending six PNGs that nothing used any more. Every rule below already existed in prose. None was checked, so none held. The fix was to make each one fail something.

| Rule                                                                                                      | Enforced by                                                      |
| --------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Every file in `src/assets` is imported somewhere                                                          | `check:tidy` in CI                                               |
| Every file in `public/` is linked from somewhere (`favicon.ico`, `robots.txt` excepted)                   | `check:tidy` in CI                                               |
| Shipped file names are lowercase kebab-case, no spaces                                                    | `check:tidy` in CI                                               |
| No file over 3 MB in `src/assets` or over 300 kB in `public/`                                             | `check:tidy` in CI                                               |
| Every repo path and code file name in CLAUDE.md, README.md, PRODUCT.md and `screenshots/README.md` exists | `check:tidy` in CI                                               |
| `plans/` holds open work only                                                                             | `check:tidy` in CI                                               |
| No `*.tmp.mjs` is committed; the top level of `screenshots/` holds only the canonical set                 | `check:tidy` (the second locally, since renders are git-ignored) |
| `screenshots/` topic folders expire after 30 days                                                         | `prune-screenshots.mjs`, run by `capture.mjs`                    |

How to work with it:

- **Replacing a file? Remove the old one in the same commit.** Move it to `../GalOfriPhysiotherapy-source-assets/` first if it is an original (that folder's README has the rules: originals are never deleted, every folder gets a README). That is the whole reason orphans accumulated.
- **A plan is deleted in the commit that finishes it.** Git history keeps it. `plans/` exists only while there is open work in it.
- **When a doc passage stops being true, fix it in the change that made it untrue.** `check:tidy` catches a vanished path, not a claim that went stale around a path that still exists, so this half is on whoever makes the change. To mention a removed file on purpose, write it as `git show <sha>:<path>`; the check skips that form.
- **Don't silence a `check:tidy` failure by widening an allowlist.** Each rule has a one-line reason in `scripts/check-tidy.mjs`; if a rule is wrong, change the rule and its comment together.
- Run `npm run check:tidy` before pushing; it takes well under a second.

## Git conventions

Commit subjects follow Conventional Commits style already used in history: `feat:`, `fix:`, `refactor:`, `redesign:`, plus `docs:`, `test:`, `ci:` and `chore:` (repo maintenance). Keep that prefix convention. Only commit when explicitly asked.

**Never `git add -A` or `git add .` — stage the specific files you changed.**
This working tree routinely holds someone else's half-finished work, and a
blanket add sweeps it into your commit under your commit message. It happened
on 2026-09-19: a CI commit swallowed an in-progress palette redesign, five
source files and `PRODUCT.md`, and had to be unpicked with `reset --soft` and a
force-push. `git status` before committing, and name the paths.

### Parallel sessions

The owner routinely runs several Claude sessions on this repo at once. The
signs: changes in files you never touched, untracked files, new `screenshots/`
folders, a dev or preview server you did not start, `main` moving under you,
extra entries in `git worktree list`. **That is the normal state, not an
incident.** Their work is not yours to clean up: never `stash`, `reset`,
`checkout --`, `restore` or `clean` it, and never stop a server you did not
start. Mention what you saw to the owner in a line, and carry on.

- **Do substantive work in your own worktree**, not the shared folder:
  `git fetch origin && git worktree add <scratchpad>/wt-<topic> -b <branch> origin/main`,
  then `npm ci` inside it, since worktrees share history but not
  `node_modules`. Don't link the shared `node_modules` in instead: a recursive
  delete through a link can take the original with it. Your builds,
  measurements and screenshots then see only your changes. The shared
  folder's `dist/` is whatever the last session built, other people's
  uncommitted work included.
- **If you already edited in the shared folder** and a file you changed also
  carries someone else's hunks, stage only yours: take your hunks from
  `git diff -U0 <file>` into a patch, `git apply --cached --unidiff-zero` it,
  and read `git diff --cached` before committing.
- **Merge from a throwaway worktree, never by switching the shared folder.**
  `git checkout main` there fails whenever another session has uncommitted
  changes in a file your branch touches. Instead:

  ```
  git fetch origin
  git worktree add --detach <scratchpad>/wt-merge origin/main
  cd <scratchpad>/wt-merge
  git merge --no-ff <branch> -m "Merge branch '<branch>'"
  git push origin HEAD:main
  ```

  Then `git worktree remove` it and delete the branch, locally and on origin.
  This works wherever `main` is checked out and whatever the shared folder
  holds. A rejected push means another session merged first: remove the
  worktree and start again from the fetch. Don't move refs by hand
  (`commit-tree`, `update-ref`, `symbolic-ref`); the permission layer blocks
  it as destructive, and rightly.

- The shared folder's local `main` may lag `origin/main` afterwards. Leave it;
  whoever works there pulls once their tree allows it.
- **Servers are one per project folder.** `astro dev` and `astro preview` run
  as daemons (`astro dev stop`, `astro preview stop`), and a second start only
  reports the running one, e.g. "already running at http://localhost:4322".
  Read from that server if you need one; don't stop it. The same lock keeps
  `npm test` from starting its own preview while someone else's is up, so push
  your branch and let CI run the suite: it tests exactly your commit, with
  nobody's uncommitted work in it, which is the cleaner signal anyway.
- **Leave the shared folder on the branch you found it on.** If it ends up on
  yours, the next session's commit lands there. Switch it back once
  `git diff --quiet main <branch>` holds, which is when the switch changes no
  file.

## CI and deployment (`.github/workflows/ci.yml`)

**Production deploys are gated on CI, and `main` no longer deploys on push.**
If you push to `main` and nothing appears on Vercel for a few minutes, that is
the design, not a breakage. `vercel.json` carries
`git.deploymentEnabled: { "main": false }`, so Vercel's git integration ignores
pushes to `main`; the workflow's `deploy` job fires the project's
`ci-production` deploy hook after the `verify` job is green. A red suite means
no deploy at all. Recover a stuck deploy with Redeploy in the Vercel dashboard,
or by POSTing the hook. Preview deployments for feature branches are untouched
— only `main` is disabled.

- The hook URL takes **no auth header**, so anyone holding it can deploy. It
  lives in the `VERCEL_DEPLOY_HOOK_URL` repository secret and must never be
  pasted into a file, a commit or a chat. Rotate it from the Vercel project's
  Git settings if it leaks.
- Vercel's **Ignored Build Step is the wrong tool here** and was rejected on
  purpose. It runs at push time, when the workflow has only just been queued,
  so it would have to poll for a CI result from inside a Vercel build — and a
  build it skips is canceled outright, with nothing to start it again once CI
  turns green. Don't "simplify" the deploy job into it.
- Do not swap `git.deploymentEnabled` for the deprecated `github.enabled`.
  The latter is documented to stop deploy hooks firing, which would break this
  chain. `git.deploymentEnabled: false` plus a deploy hook is verified working
  (observed 2026-09-19: a push to `main` produced no deployment, and the
  production deployment appeared only after the `deploy` job ran).
- **Bumping `@playwright/test` means bumping the container tag in the same
  commit.** The job runs in `mcr.microsoft.com/playwright:v<version>-noble`,
  pinned by hand, and nothing derives one from the other. If they drift, the
  installed Playwright asks for a browser revision the image does not carry.
  The "Confirm the image carries every browser this Playwright wants" step
  catches it by checking that the paths `playwright install --dry-run` names
  actually exist — `--dry-run` alone exits 0 either way and cannot catch this.
- **The workflow declares a Playwright project per browser, and CI has to have
  every one of them.** `playwright.config.ts` grew a `Desktop Firefox` project
  in `c90c09d` while CI installed only `chromium webkit`, and every run for the
  next ten hours failed on `browserType.launch: Executable doesn't exist` —
  seven tests red, fifty-two green underneath, nobody blocked, so the signal
  was ignored instead of fixed. The image now supplies all three, so adding a
  project is usually free; adding one the image lacks is not.
- **`HOME` is set to `/root` on the test step, and removing it breaks Firefox
  only.** The runner points `HOME` at `/github/home`, which the container's
  root user does not own, and Firefox refuses to launch under a `$HOME` it does
  not own — the same seven header tests go red, with a different message. It is
  scoped to that one step so the npm cache keeps its usual location.
- CI runs on **every branch push**, not just `main`, so the result arrives
  before the merge rather than after it. One job, not two: splitting lint/build
  from e2e made the second job redo checkout and `npm ci` for no benefit.
- `PW_SKIP_BUILD=1` tells the `webServer` block to run `npm run preview`
  without rebuilding, because CI already ran `npm run build` as its own step
  (which keeps a build failure reported as a build failure rather than as a
  webServer that exited early). Locally, leave it unset.
- **Don't reintroduce `actions/cache` for the browsers.** It was there, and the
  container replaced it. Caching the binaries never helped much: the cache does
  not hold the apt packages they link against, so `install-deps` still ran on
  every hit, at 35–59s depending on how the apt mirrors felt that minute. The
  image carries both, and pulling it costs 24–32s instead. Measured over four
  cached runs and three container runs: ~2:32 average before, ~2:08 after, and
  a much narrower spread. Don't expect more than that from this job — most of
  what is left is the suite itself.

- **Dependabot** (`.github/dependabot.yml`) opens one grouped PR a month for
  packages and one for the CI actions. For packages it skips major versions,
  and Playwright because of the container tag above. For the actions it does
  propose major versions, so read their release notes before merging. The
  deploy jobs run only on `main`, so a PR does not test them. Merging one to
  `main` deploys.

## Security headers (`vercel.json`)

- `vercel.json` sets a strict `Content-Security-Policy` (plus `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`) applied by Vercel to every response.
- `script-src` is locked to `'self'` plus four SHA-256 hashes — Astro inlines the small per-page `<script type="module">` blocks (Nav's menu toggle, `BaseLayout`'s scroll-reveal observer, `Contact`'s form handler, `Testimonials`' carousel dots) directly into the HTML instead of emitting external files, so a plain `'self'` would block them.
- **If you edit the inline `<script>` in `Nav.astro`, `BaseLayout.astro`, `Contact.astro`, or `Testimonials.astro`, the browser will silently block it in production** (CSP violation, swallowed unless devtools console is open) because its hash changed. A package update can change it too, because Astro minifies these scripts. After either, run `npm run build && npm run check:csp` and put the hashes it prints into `script-src` in `vercel.json`. CI runs the same check, so a mismatch blocks the deploy.
- **Google Analytics 4 is allowed through the CSP and loads only after consent** (added Nov 2026). `script-src` carries `https://www.googletagmanager.com` as a host (the tag is an external file, so it needs no hash); `img-src` and `connect-src` carry `*.google-analytics.com`, `*.analytics.google.com` and `*.googletagmanager.com`, which is Google's own list. The consent logic is `src/scripts/analytics.ts`, imported by `ConsentBanner.astro` (rendered in `BaseLayout`), which Astro emits as an external file, so it adds no hash either. The measurement ID is `SITE.analyticsId`. Nothing from Google is requested and no cookie is written until "אישור"; "לא תודה" loads nothing; `gal-consent` in localStorage remembers the answer; the footer and privacy page have a `data-consent-settings` button that reopens the banner, and withdrawing consent deletes the `_ga*` cookies. Ads features are off (`allow_google_signals: false`, ad consent signals denied), and the cookie lifetime is 13 months. Events: `phone_click`, `whatsapp_click`, `email_click` (clicks on `tel:`, `wa.me`/`/wa`, `mailto:` links, with `link_location` = sticky_bar, header, footer or the section id) and `generate_lead` (a real form submission, through the `contact-form-sent` event that `Contact.astro` dispatches; the honeypot branch does not). No form data is ever sent. `playwright.config.ts` gives every test an already-answered banner (`gal-consent=denied`), because an unanswered one covers the bottom of the page; `e2e/consent.spec.ts` resets that to test the banner. The tests stub Google, so they cannot see a CSP mistake: after any CSP edit, serve `dist/` with the generated `dist/_headers` policy in a real browser, accept, and check for violations and a request to `google-analytics.com/g/collect`. If the privacy page's section 8 or the data collected changes, update the policy in the same commit.
- `style-src` keeps `'unsafe-inline'` because of the one inline `style="backdrop-filter:..."` in `Contact.astro`; everything else on the site is external CSS via Tailwind, so this is the only relaxation from a fully strict policy.

## Known issues

- **The testimonials carousel needs `contain-paint` below `lg` or the whole page becomes swipeable sideways.** A horizontal scroller's clipped content still counts towards `<html>`'s scrollable overflow even though every ancestor up to `<body>` reports the correct width, so the document went to 801px at a 390px viewport and a diagonal swipe slid the site off screen — in Chromium _and_ WebKit. `overflow-x: hidden`/`clip` on html, body or any wrapper does not fix it; paint containment is the only thing that does, and it has to come back off at `lg` where the scroller becomes a plain grid. The breakpoint was `md` until Sep 2026; the carousel now runs to `lg`, because three columns at 768px left each quote in a 141px-wide box showing 128 of 523px of text. Guarded by "the document never becomes horizontally scrollable" in `e2e/homepage.spec.ts`; that test primes every section's scroll-reveal first, because a section still carrying its reveal `transform` contains the overflow and would make the assertion vacuous.
- ~~The contact form does not actually send anywhere yet.~~ **Resolved 2026-09-17**, and **confirmed end to end on 2026-09-19**: a real Web3Forms access key is set in `Contact.astro` and a submission through the live site returned `{"success": true}` with the payload echoed back. Two test messages were delivered in the process.
- **The contact form cannot be tested end to end from headless Chrome, and the failure looks exactly like a broken form.** Web3Forms' bot layer answers the CORS preflight with `403`, so the browser never sends the POST, `fetch` throws `net::ERR_FAILED`, and the page shows its own error state — with no CSP violation and nothing in the console. The signal it keys on is the headless signature: Chrome announces `HeadlessChrome` in `Sec-CH-UA`, and the 403 response asks for exactly those client hints back (`accept-ch: Sec-CH-UA-Bitness, Sec-CH-UA-Arch, …`). Overriding the UA **and** `userAgentMetadata` through CDP `Network.setUserAgentOverride` gets `OPTIONS 200` and `POST 200`; interleaved A/B, repeated, with nothing else changed. `curl` is no help either — it gets its own 403, `"Use our API in client side … (Pro plan is required)"`, because it looks like a server. To exercise the form's own success and error branches without sending anything, intercept the request and stub it, **and answer the `OPTIONS` with CORS headers** — stubbing only the POST makes a "success" fixture come back looking like a failure.
- **The site lives at `https://physiog.co.il` (the apex, no www).** `SITE.url`, `site` in `astro.config.mjs` and the Sitemap line in `public/robots.txt` must agree. The domain is registered at JetServer (expires 2027-10-20), its nameservers are Cloudflare's, and `wrangler.jsonc` attaches it to the Worker as a custom domain. `www.physiog.co.il` 301-redirects to the apex through its own Worker in `redirect-www/` (separate from the site; deployed by hand with the command in its `wrangler.jsonc`, since CI's token cannot attach domains). The old `gal-physio.vercel.app` 301-redirects every path to the apex through `redirects` in `vercel.json` (Cloudflare's build ignores that key); retire the Vercel project and its deploy job when Search Console shows the move is done.

## Boundaries

- **The contact form has two routes, and `worker/index.js` is the site's only server code.** The form posts to Web3Forms and to `/api/lead`, a Worker that emails the same lead to `SITE.email` through Cloudflare Email Sending. Two leads in December 2026 were recorded by Web3Forms and never emailed. Either route succeeding counts as sent, so a broken copy is invisible on the page: look for `Lead copy was not sent` in the Worker's logs. It needs `physiog.co.il` onboarded under Email Sending and `SITE.email` verified as a destination address in the Cloudflare account. Changing `SITE.email` means verifying the new address first. Keep the Worker to this one job.
- Don't add a CMS, backend, or client-side framework (React/Vue/etc.) to solve something Astro + vanilla JS already handles — this site is intentionally static and dependency-light (check `package.json` before reaching for a new library).
- Don't rename `--color-teal-*` tokens site-wide as a "cleanup" — it's a large, unrequested diff; note the misnomer instead if it comes up. (`--font-serif` → `--font-heading` was renamed in Sep 2026, but only because the heading face was being replaced anyway and the old name would have described a sans as a serif — a second misnomer rather than one removed.)
