import type { ImageMetadata } from 'astro';
import { dishes } from './menu';
import lime from '../assets/cut/lime.webp';
import lime2 from '../assets/cut/lime2.webp';
import leaf from '../assets/cut/leaf.webp';
import anise from '../assets/cut/anise.webp';
import anise2 from '../assets/cut/anise2.webp';
import chilli from '../assets/cut/chilli.webp';
import raita from '../assets/cut/raita.webp';
import sweet from '../assets/cut/sweet.webp';

// A loose ingredient around the tin. x and y are in tin-widths from its centre.
export type Prop = { img: ImageMetadata; x: number; y: number; size: number; rot: number; depth: number };
const p = (img: ImageMetadata, x: number, y: number, size: number, rot: number, depth: number): Prop => ({ img, x, y, size, rot, depth });

// The word, colours and cut-out of each biryani live in menu.ts, so the menu page wears the same ones.
type Stop = { dish: string; flat: boolean; props: Prop[] };   // flat: photographed from directly above, so it can roll
export type StageDish = Stop & { word: string; narrow: number; wide: number; bg: string; fg: string; tin: ImageMetadata };

const stops: Stop[] = [
  { dish: 'Donne Egg Biryani', flat: true, props: [p(anise, -.74, -.2, .2, -20, 1.4), p(lime2, .78, .22, .27, 10, 1), p(leaf, .7, -.34, .24, 150, 1.8)] },
  { dish: 'Donne Mutton Biryani', flat: false, props: [p(raita, -.8, -.02, .34, 0, 1), p(chilli, .74, -.16, .17, 30, 1.6), p(leaf, .8, .3, .24, -10, 1.2)] },
  { dish: 'Donne Chicken Biryani', flat: false, props: [p(lime, -.78, -.02, .26, -14, 1), p(anise2, .72, -.12, .19, 25, 1.7), p(sweet, .73, .16, .3, 6, 1)] },
  { dish: 'Donne Chicken Kebab Biryani', flat: false, props: [p(chilli, -.74, -.04, .18, -30, 1.6), p(lime2, .78, .16, .27, 0, 1), p(leaf, -.92, .1, .2, 30, 1.2)] },
  { dish: 'Donne Chicken Lollipop Biryani', flat: false, props: [p(raita, .69, .1, .29, 0, 1), p(anise, -.9, -.08, .18, 12, 1.7), p(lime, -.72, .1, .24, 16, 1)] },
  { dish: 'Donne Veg Biryani', flat: true, props: [p(sweet, -.78, .02, .34, -8, 1), p(leaf, .74, -.28, .25, 170, 1.7), p(chilli, .74, .22, .16, 60, 1.3)] },
];
export const stageDishes: StageDish[] = stops.map((s) => {
  const d = dishes.find((x) => x.name === s.dish);
  if (!d?.look) throw new Error(`home.ts: "${s.dish}" is not a biryani in menu.ts`);
  return { ...s, ...d.look, tin: d.cut };
});

export const greetingProps = { leaf, chilli, lime };
