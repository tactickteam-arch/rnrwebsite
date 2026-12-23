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

export type Outlet = { name: string; city: 'Bengaluru' | 'Chennai'; address: string; hours: string; photo: string };

// The five outlets the homepage shows, with addresses from RNR's own ordering system (rnr.dotpe.in).
export const outlets: Outlet[] = [
  { name: 'Koramangala', city: 'Bengaluru', address: '7, Mahakavi Vemana Rd, KHB Block, Koramangala 4-B Block, Bengaluru', hours: '11 AM – 11 PM', photo: 'koramangala' },
  { name: 'Jayanagar', city: 'Bengaluru', address: '30th Cross Rd, 4th Block, Jayanagar, Bengaluru', hours: '11 AM – 11 PM', photo: 'jayanagar' },
  { name: 'RT Nagar', city: 'Bengaluru', address: 'First Floor, 367, 80 Feet Rd, Judges Colony, RT Nagar, Bengaluru 560032', hours: '11 AM – 11 PM', photo: 'rt-nagar' },
  { name: 'Sahakara Nagar', city: 'Bengaluru', address: 'Nandhana Palace, Sahakara Nagar, Bengaluru', hours: '11 AM – 11 PM', photo: 'sahakara-nagar' },
  { name: 'Anna Nagar', city: 'Chennai', address: 'No. 97/5, AF Block, 12th Main Road, 4th Avenue, Shanthi Colony, Anna Nagar West, Chennai', hours: '11 AM – 11 PM', photo: 'anna-nagar' },
];

export const mapsLink = (o: Outlet) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`RNR Biryani ${o.name}, ${o.address}`)}`;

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
