# RNR Biryani: website

A static site built with Astro 5, GSAP + ScrollTrigger and Lenis smooth scroll. Fonts are self-hosted (Fraunces and Hanken Grotesk), so there are no external font requests. Everything used is free.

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
| Outlets | `src/data/site.ts` → `outlets` (set `confirmed: true` to show the map) |
| Reviews | `src/data/site.ts` → `reviews` (the homepage section appears automatically once filled) |
| Press articles | `src/data/site.ts` → `press` |
| Dishes, descriptions, prices, veg flag | `src/data/menu.ts` (add `price: 299` to show a price) |
| Photos | Put originals in `src/assets/img/` and import them in `menu.ts`. Resizing and WebP conversion happen automatically. |

## Structure
- `src/pages/`: Home, Menu, Story, Visit, Press, 404
- `src/components/`: reusable sections (Signatures, Chapters, DonneWay, VisitBlock…)
- `src/scripts/motion.ts`: all animation (re-initialised on each page transition; respects the "reduce motion" setting)
- `src/styles/global.css`: design tokens (colours, type, buttons)

## Free hosting
Any static host works. Cloudflare Pages or Netlify (both free) are recommended: connect the repo, set the build command to `npm run build` and the output folder to `dist`. Then point the rnrbiryani.com DNS at the host.
