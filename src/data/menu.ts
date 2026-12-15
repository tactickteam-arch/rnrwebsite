import type { ImageMetadata } from 'astro';
import mutton from '../assets/img/donne-mutton-biryani-scaled.jpg';
import muttonSq from '../assets/img/mutton-hero.jpg';
import chicken from '../assets/img/donne-chicken-biryani.jpg';
import kebab from '../assets/img/donne-chicken-kebab-biryani.jpg';
import lollipop from '../assets/img/donne-chicken-lollipop-biryani.jpg';
import egg from '../assets/img/donne-egg-biryani.jpg';
import veg from '../assets/img/donne-veg-biryani.jpg';
import rice from '../assets/img/donne-biryani-ricee.jpg';
import c65 from '../assets/img/chicken-65-boneless.jpg';
import guntur from '../assets/img/guntur-chicken-dry.jpg';
import sholay from '../assets/img/egg-sholay.jpg';
import mushroom from '../assets/img/mushroom-ghee-roast.jpg';
import paneerGhee from '../assets/img/paneer-ghee-roast.jpg';
import naati from '../assets/img/naati-chicken-curry.jpg';
import chops from '../assets/img/mutton-chops.jpg';
import kurma from '../assets/img/mutton-kurma.jpg';
import paneerTikka from '../assets/img/paneer-tikka-masala.jpg';

export type Category = 'biryani' | 'starters' | 'curries';

export type Dish = {
  name: string;
  category: Category;
  veg: boolean;
  desc: string;
  image: ImageMetadata;
  thumb?: ImageMetadata;
  price?: number; // TODO: prices from RNR's live menu
  signature?: boolean;
};

export const categories: { id: Category; label: string; blurb: string }[] = [
  { id: 'biryani', label: 'Donne Biryani', blurb: 'Short-grain rice, green masala, slow fire.' },
  { id: 'starters', label: 'Starters', blurb: 'Fried, roasted and fiery. Made for sharing.' },
  { id: 'curries', label: 'Curries', blurb: 'Naati-style gravies to go with your Donne.' },
];

// Descriptions are drafts written from the photographs; RNR to confirm.
export const dishes: Dish[] = [
  { name: 'Donne Mutton Biryani', category: 'biryani', veg: false, signature: true, image: mutton, thumb: muttonSq, desc: 'Tender mutton slow-cooked in green masala' },
  { name: 'Donne Chicken Biryani', category: 'biryani', veg: false, signature: true, image: chicken, desc: 'The original Bengaluru classic' },
  { name: 'Donne Chicken Kebab Biryani', category: 'biryani', veg: false, signature: true, image: kebab, desc: 'Crisp kebabs over fragrant rice' },
  { name: 'Donne Chicken Lollipop Biryani', category: 'biryani', veg: false, signature: true, image: lollipop, desc: 'A house favourite with a crunch' },
  { name: 'Donne Egg Biryani', category: 'biryani', veg: false, signature: true, image: egg, desc: 'Simple, comforting, generous' },
  { name: 'Donne Veg Biryani', category: 'biryani', veg: true, signature: true, image: veg, desc: 'Garden vegetables, same slow method' },
  { name: 'Donne Biryani Rice', category: 'biryani', veg: true, image: rice, desc: 'Just the masala rice, the way it should be' },
  { name: 'Chicken 65 Boneless', category: 'starters', veg: false, image: c65, desc: 'Fiery, crisp and boneless' },
  { name: 'Guntur Chicken Dry', category: 'starters', veg: false, image: guntur, desc: 'Guntur red chilli heat' },
  { name: 'Egg Sholay', category: 'starters', veg: false, image: sholay, desc: 'Spiced, fried and addictive' },
  { name: 'Mushroom Ghee Roast', category: 'starters', veg: true, image: mushroom, desc: 'Mushrooms roasted in ghee and red masala' },
  { name: 'Paneer Ghee Roast', category: 'starters', veg: true, image: paneerGhee, desc: 'Paneer, ghee and a tangy roast masala' },
  { name: 'Nati Chicken Curry', category: 'curries', veg: false, image: naati, desc: 'Country-style chicken curry' },
  { name: 'Mutton Chops Curry', category: 'curries', veg: false, image: chops, desc: 'Slow-simmered mutton chops' },
  { name: 'Mutton Kurma', category: 'curries', veg: false, image: kurma, desc: 'Rich, mellow and fragrant' },
  { name: 'Paneer Tikka Masala', category: 'curries', veg: true, image: paneerTikka, desc: 'Smoky paneer in a tomato masala' },
];

export const signatures = dishes.filter((d) => d.signature);
