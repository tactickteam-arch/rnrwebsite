import type { ImageMetadata } from 'astro';
// Every dish is shown as a cut-out from RNR's own photographs (cut from the 2560px originals).
import mutton from '../assets/cut/mutton.webp';
import chicken from '../assets/cut/chicken.webp';
import kebab from '../assets/cut/kebab.webp';
import lollipop from '../assets/cut/lollipop.webp';
import egg from '../assets/cut/egg.webp';
import veg from '../assets/cut/veg.webp';
import rice from '../assets/cut/rice.webp';
import c65 from '../assets/cut/c65.webp';
import guntur from '../assets/cut/guntur.webp';
import sholay from '../assets/cut/sholay.webp';
import mushroom from '../assets/cut/mushroom.webp';
import paneerGhee from '../assets/cut/pghee.webp';
import naati from '../assets/cut/nati.webp';
import chops from '../assets/cut/chops.webp';
import kurma from '../assets/cut/kurma.webp';
import paneerTikka from '../assets/cut/tikka.webp';

export type Category = 'biryani' | 'starters' | 'curries';

export type Dish = {
  name: string;
  category: Category;
  veg: boolean;
  desc: string;
  cut: ImageMetadata;
  /** biryanis only: the word, field colour and word colour they wear on the homepage and the menu.
      narrow and wide are the word's width in em at 75% and 125% font width (Anek 800), for sizing it to fit.
      dark: the field is dark, so the type around the tin is rice-coloured and the buttons gold. */
  look?: { word: string; bg: string; fg: string; narrow: number; wide: number; dark: boolean };
  price?: number; // TODO: prices from RNR's live menu
  signature?: boolean;
};
const look = (word: string, bg: string, fg: string, narrow: number, wide: number, dark = true) => ({ word, bg, fg, narrow, wide, dark });

export const categories: { id: Category; label: string; blurb: string }[] = [
  { id: 'biryani', label: 'Donne Biryani', blurb: 'Short-grain rice, green masala, slow fire.' },
  { id: 'starters', label: 'Starters', blurb: 'Fried, roasted and fiery. Made for sharing.' },
  { id: 'curries', label: 'Curries', blurb: 'Naati-style gravies to go with your Donne.' },
];

// Descriptions are drafts written from the photographs; RNR to confirm.
export const dishes: Dish[] = [
  { name: 'Donne Mutton Biryani', category: 'biryani', veg: false, signature: true, cut: mutton, look: look('Mutton', '#5c1828', '#d4ad5a', 2.181, 3.876), desc: 'Tender mutton slow-cooked in green masala' },
  { name: 'Donne Chicken Biryani', category: 'biryani', veg: false, signature: true, cut: chicken, look: look('Chicken', '#17432f', '#dcc27c', 2.24, 4.103), desc: 'The original Bengaluru classic' },
  { name: 'Donne Chicken Kebab Biryani', category: 'biryani', veg: false, signature: true, cut: kebab, look: look('Kebab', '#7d2a18', '#f0dcc0', 1.873, 3.345), desc: 'Crisp kebabs over fragrant rice' },
  { name: 'Donne Chicken Lollipop Biryani', category: 'biryani', veg: false, signature: true, cut: lollipop, look: look('Lollipop', '#8f4f12', '#f6e7c8', 2.337, 4.167), desc: 'A house favourite with a crunch' },
  { name: 'Donne Egg Biryani', category: 'biryani', veg: false, signature: true, cut: egg, look: look('Egg', '#0e4a4e', '#e3ca8a', 1.04, 1.945), desc: 'Simple, comforting, generous' },
  { name: 'Donne Veg Biryani', category: 'biryani', veg: true, signature: true, cut: veg, look: look('Veg', '#46531b', '#e8d79a', 1.093, 1.952), desc: 'Garden vegetables, same slow method' },
  { name: 'Donne Biryani Rice', category: 'biryani', veg: true, cut: rice, look: look('Rice', '#c9a24c', '#1b1f4e', 1.195, 2.205, false), desc: 'Just the masala rice, the way it should be' },
  { name: 'Chicken 65 Boneless', category: 'starters', veg: false, cut: c65, desc: 'Fiery, crisp and boneless' },
  { name: 'Guntur Chicken Dry', category: 'starters', veg: false, cut: guntur, desc: 'Guntur red chilli heat' },
  { name: 'Egg Sholay', category: 'starters', veg: false, cut: sholay, desc: 'Spiced, fried and addictive' },
  { name: 'Mushroom Ghee Roast', category: 'starters', veg: true, cut: mushroom, desc: 'Mushrooms roasted in ghee and red masala' },
  { name: 'Paneer Ghee Roast', category: 'starters', veg: true, cut: paneerGhee, desc: 'Paneer, ghee and a tangy roast masala' },
  { name: 'Nati Chicken Curry', category: 'curries', veg: false, cut: naati, desc: 'Country-style chicken curry' },
  { name: 'Mutton Chops Curry', category: 'curries', veg: false, cut: chops, desc: 'Slow-simmered mutton chops' },
  { name: 'Mutton Kurma', category: 'curries', veg: false, cut: kurma, desc: 'Rich, mellow and fragrant' },
  { name: 'Paneer Tikka Masala', category: 'curries', veg: true, cut: paneerTikka, desc: 'Smoky paneer in a tomato masala' },
];

export const signatures = dishes.filter((d) => d.signature);
