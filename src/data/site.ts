// Single source of truth for business information.
// Items marked TODO are waiting on RNR (see brand-assets/ASSET-CHECKLIST.md).

export const site = {
  name: 'RNR Biryani',
  tagline: 'Taste of 1953',
  url: 'https://rnrbiryani.com',
  description:
    "RNR Biryani: Bengaluru's Namma Donne Biryani, cooked from a family recipe since 1953. Order Donne Mutton, Chicken, Kebab and Veg Biryani online.",
  legalName: 'SRR Foods India Private Limited',
  phone: '+91 98452 31134',
  phoneHref: 'tel:+919845231134',
  email: 'feedback@rnrbiryani.com',
  hours: 'Every day · 11:00 AM – 11:00 PM',
  order: {
    direct: 'https://rnr.dotpe.in/order',
    swiggy: '', // TODO: Swiggy listing URL
    zomato: '', // TODO: Zomato listing URL
  },
  social: {
    instagram: 'https://instagram.com/rnrbiryani',
    facebook: 'https://www.facebook.com/rnrbiryani/',
  },
};

export type Outlet = {
  name: string;
  area: string;
  address: string;
  street: string;
  postcode: string;
  mapsQuery: string;
  phone?: string;
  hours: string;
  confirmed: boolean;
};

export const outlets: Outlet[] = [
  {
    name: 'RNR Koramangala',
    area: 'Koramangala',
    // TODO: RNR to confirm. Google lists this outlet at 52, 5th Cross, 100 Feet Rd, KHB Colony, 6th Block, Koramangala 560095.
    address: 'No 11, Koramangala 4th B Block, Near BDA Complex, Bengaluru, Karnataka 560034',
    street: 'No 11, Koramangala 4th B Block, Near BDA Complex',
    postcode: '560034',
    mapsQuery: 'RNR Biryani Koramangala 4th Block Bengaluru',
    phone: '+91 98452 31134',
    hours: '11:00 AM – 11:00 PM, every day',
    confirmed: true,
  },
  {
    name: 'RNR Jayanagar',
    area: 'Jayanagar',
    address: 'Address to be confirmed', // TODO
    street: '',
    postcode: '',
    mapsQuery: 'RNR Donne Biryani Jayanagar Bengaluru',
    hours: 'To be confirmed',
    confirmed: false,
  },
];

// Only outlets with a confirmed address are shown on the site.
export const liveOutlets = outlets.filter((o) => o.confirmed);

// Google rating for RNR Biryani Koramangala, as its Google listing showed on 21 Dec 2026.
// Refresh it now and then (or hide it by setting `show: false`).
export const rating = { show: true, value: 4.8, count: 216, source: 'Google' };

export type PressItem = { outlet: string; title: string; url: string; year?: string };

export const press: PressItem[] = [
  { outlet: 'The Better India', title: 'RNR Donne Biryani: the Bengaluru women entrepreneurs behind it', url: 'https://www.thebetterindia.com/283054/rnr-donne-biryani-bengaluru-swiggy-zomato-women-entrepreneurs/' },
  { outlet: 'YourStory', title: 'Women entrepreneurs bringing Donne Biryani to Bengaluru', url: 'https://yourstory.com/herstory/2022/02/women-entrepreneurs-donne-biryani-bengaluru', year: '2022' },
  { outlet: 'ET Hospitality', title: 'Bringing the Donne to your home', url: 'https://hospitality.economictimes.indiatimes.com/news/restaurants/bringing-the-donne-to-your-home/89519287' },
  { outlet: 'Hotelier India', title: 'For the love of Donne Biryani', url: 'https://www.hotelierindia.com/fb/for-the-love-of-donne-biryani' },
  { outlet: 'Curly Tales', title: "A grandmother's Donne Biryani, served from a cloud kitchen", url: 'https://curlytales.com/sisters-sell-grandmothers-donne-biryani-in-cloud-kitchen-earn-%E2%82%B910-crore-a-year/' },
  { outlet: 'Global Indian', title: "Bringing alive the magic of her grandmother's biryani", url: 'https://www.globalindian.com/story/entrepreneur/ramya-ravi-the-harvard-educated-entrepreneur-bringing-alive-the-magic-of-her-grandmothers-biryani/' },
  { outlet: 'The Weekend Leader', title: 'Happening on cloud', url: 'https://www.theweekendleader.com/Success/3040/happening-on-cloud.html' },
  { outlet: 'Travel Dine', title: 'On a Donne Biryani trail', url: 'https://www.traveldine.com/on-a-donne-biryani-trail/' },
  { outlet: 'LBB', title: 'RNR Donne Biryani, Jayanagar', url: 'https://lbb.in/bangalore/rnr-donne-biryani-jayanagar/' },
  { outlet: 'Zee Zest', title: 'The best Naati-style food in Bengaluru', url: 'https://zeezest.com/food/8-places-for-the-best-naati-style-food-in-bengaluru-zee-zest-156' },
  { outlet: 'Bangalore Insider', title: 'RNR Restaurants', url: 'https://www.bangaloreinsider.com/rnr-restaurants/' },
  { outlet: 'Eenadu', title: 'Featured in Eenadu (Telugu)', url: 'https://www.eenadu.net/telugu-news/women/general/6204/122042100' },
];

export type Review = { quote: string; name: string; source: string; rating: number };

// TODO: add 6–10 real reviews (Google / Zomato / Swiggy). The section stays hidden while empty.
export const reviews: Review[] = [];
