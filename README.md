# RNR Biryani: website

A static Astro 5 site, built to match the reference video `finalfinalrnr.mp4`. Fonts are self-hosted: Cormorant Garamond for headings, Manrope for text, and Montserrat for "Taste of 1953". The menu book uses StPageFlip (`page-flip`, MIT licence). Everything used is free.

## Run it
```bash
npm install
npm run dev       # http://localhost:4321 (live reload)
npm run build     # production build → dist/
npm run preview   # serve the production build
```

## Updating content
| What | Where |
|---|---|
| Phone, email, hours, order link, socials, press articles | `src/data/site.ts` |
| The five outlets (name, city, address, photo) | `src/data/site.ts` → `outlets` |
| Hero slides | `src/assets/v/hero-1.jpg` … `hero-3.jpg` |
| Outlet card photos | `src/assets/v/outlets/<photo>.jpg` |
| Menu cards (each course cycles its photos on hover) | `src/assets/v/courses/<course>.jpg`, then `-2`, `-3` … |
| Menu book pages (560×662) | `src/assets/v/menu/*.jpg`; their order is set in `src/components/MenuBook.astro` |
| Page-turn sounds | `public/sfx/page-flip.mp3` and `page-flip-2.mp3` (they alternate) |
| Privacy policy text | `src/assets/v/privacy.md` |

Some photos are still stills taken from the reference video: hero slides 2 and 3, the outlet, menu-card and menu-page images. When RNR sends the originals, replace each file with one of the same name, at least 2× the size shown.

## How it works
- **Colours and type** live in `src/styles/global.css`: navy `--navy`, gold `--gold`, cream `--cream`. Headings are Cormorant Garamond, with gold italics for the accent word.
- **Logo**: `src/components/Logo.astro` combines the traced emblem (`src/assets/v/emblem.svg`) with the RNR wordmark (`rnr-word.svg`), filled with the gold gradient in `Gold.astro`.
- **Stacking sections**: a `.stack` section sticks; the next one, marked `.stack.card`, slides over it, and the covered section dims (`src/scripts/site.ts`).
- **Story**: the section pins while the 200vh run below it scrolls past. It changes chapter at 30% and 64% of that run. The emblem turns with the scroll and spins 30° at each chapter.
- **Intro**: runs once per browser session, and never when the visitor has asked for reduced motion.
- **Menu book**: `src/components/MenuBook.astro` and `src/scripts/book.ts`. Any element with `data-open-menu` opens it.

## Structure
- `src/pages/`: home, media, privacy policy and 404. The old `/menu/`, `/story/`, `/visit/` and `/press/` addresses redirect to the matching homepage section or to `/media/` (set in `astro.config.mjs`).
- `src/components/home/`: Intro, Hero, Story, Trending, Tables (outlets and the five courses), Contact.
- `src/scripts/`: `site.ts` (everything that moves), `book.ts`, `spices.ts`.

## Free hosting
Any static host works. Cloudflare Pages or Netlify (both free) are recommended: connect the repo, set the build command to `npm run build` and the output folder to `dist`. Then point the rnrbiryani.com DNS at the host.
