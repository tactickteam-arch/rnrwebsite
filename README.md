# RNR Biryani: website

A static site built with Astro 5, with no animation libraries. Fonts are self-hosted (Anek for headings, Latin and Kannada, and Hanken Grotesk for text), so there are no external font requests. Everything used is free.

## Run it
```bash
npm install
npm run dev       # http://localhost:4321 (live reload)
npm run build     # production build → dist/
npm run preview   # serve the production build
```

## Updating content (no design skills needed)
| What | File |
|---|---|
| Phone, email, hours, order links (Swiggy/Zomato), socials | `src/data/site.ts` → `site` |
| Outlets | `src/data/site.ts` → `outlets` (set `confirmed: true` to show it on the site) |
| Reviews | `src/data/site.ts` → `reviews` (the review section appears automatically once filled) |
| Press articles | `src/data/site.ts` → `press` |
| Dishes, descriptions, prices, veg flag | `src/data/menu.ts` (add `price: 299` to show a price) |
| A biryani's colour and giant word (homepage and menu) | `src/data/menu.ts` → that dish's `look` |
| Dish pictures | Each dish uses a cut-out from `src/assets/cut/` (a transparent WebP of the dish in its tin, at least 1000px wide). Resizing and format conversion happen at build time. |
| Photos | `src/assets/img/`, at full resolution (2560px). Import them where they're used. |
| Share image | `src/assets/img/og.jpg` (1200×630) |

## How the look works
One system runs through every page, so a new section should reuse it rather than invent its own.

- **Colours.** RNR's own: the navy of the tin (`--ink`) and the gold of its seal (`--gold`), with rice (`--rice`) for light fields and deep colours from the food for the rest: wine, brick, amber, forest, peacock and moss (all in `src/styles/global.css`). Each page opens on one: Home rice, Menu navy, Story wine, Visit peacock, Press gold, 404 rice. Each biryani wears its own (`look` in `src/data/menu.ts`). Type on dark fields is rice-coloured and buttons there are gold. The footer is always the tin's inside (`--night`) with "Oota aytha?" in gold.
- **Type.** Headings are Anek 800 at 125% width. Page titles use `.intro .title` and fit the screen exactly: set `--wd` to the widest line's width in em at 125%, and `--wm` to its width at 75% (used on phones). `--cap` and `--capm` limit the height. The widths are measured in the browser. Current values are in each page's opening.
- **Header.** The header has no bar of its own. Any section with `data-hdr="<colour>"` tints it while under it; add `data-hdr-ink="pale"` on dark fields to turn its type rice-coloured and its emblem and button gold. The phone's browser bar (`theme-color`) follows the same colour, and the colour shown when a page is pulled past either end matches the opening or the footer. The logic is in `src/scripts/site.ts`.
- **Motion** (`src/scripts/scroll.ts`, all off with "reduce motion"): `data-stretch` widens a word as it scrolls in, `data-iris` opens a round photo, `data-roll` turns a cut-out, `data-wipe` fills a row with ink from the pointer.
- **Shared pieces** (`src/components/ui/`): `BigRows` (big linked rows, used for press and contact), `OutletTin` (an outlet with its map tucked in an open tin; the lid lifts when it scrolls into view), `VegMark`.
- **Phones.** Every tap target is at least 44px; text is 15px or larger; the page keeps clear of notches and the home bar (`viewport-fit=cover` with `env(safe-area-inset-*)`); pages cross-fade under a header that stays put. A sideways phone gets its own layout for the homepage opening.
- **Opening hours** (`src/scripts/clock.ts`): any element with `data-hours="11-23"` says whether RNR is open, in Bengaluru time.

## Structure
- `src/pages/`: Home, Menu, Story, Visit, Press, 404
- `src/components/home/`: homepage sections, in order: Stage ("Oota aytha?" and the biryanis), Wait (press and hold), Leaf (drag the dishes), Said (press), Again (closing)
- `src/data/home.ts`: the homepage stops: which biryani, and the ingredients around each tin (colours and words come from `menu.ts`)
- `src/scripts/home/`: homepage motion, plain TypeScript
- `src/assets/cut/`: dishes and ingredients cut out of RNR's own photos; `public/film/`: a 10-second silent cut of RNR's serving film
- `src/assets/fonts/`: Anek (SIL Open Font License, `ANEK-LICENSE.txt`)
- `src/styles/global.css`: colours, type, buttons and the shared page pieces

## Free hosting
Any static host works. Cloudflare Pages or Netlify (both free) are recommended: connect the repo, set the build command to `npm run build` and the output folder to `dist`. Then point the rnrbiryani.com DNS at the host.
