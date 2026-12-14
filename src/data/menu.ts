export interface BurgerLayerHotspot {
  id: string;
  label: string;
  shortLabel: string;
  detail: string;
  dotX: number;
  dotY: number;
  side: 'right' | 'left';
  cardOffsetY: number;
}

export interface WingFlavor {
  id: string;
  name: string;
  badge?: string;
  tagline: string;
  description: string;
  heat: number;
  sweet: number;
  savory: number;
  image: string;
  accentHex: string;
  price6pc: number;
}

export type FullMenuCategory =
  | 'Signature Steaks'
  | 'Burgers & Sandwiches'
  | 'Appetizers'
  | 'Rice Plates'
  | 'Everyday Favorites'
  | 'Pasta & Noodles'
  | 'Seafood'
  | 'Salad & Wrap'
  | 'Breakfast & Brunch'
  | 'Desserts'
  | 'Drinks';

export interface OfficialMenuItem {
  id: string;
  name: string;
  category: FullMenuCategory;
  subGroup?: string;
  price: number;
  priceDisplay: string;
  bestseller?: boolean;
  spicy?: boolean;
  note?: string;
  image?: string;
  showThumb?: boolean;
}

export interface FeaturedMenuVariant {
  id: string;
  label: string;
  shortTag: string;
  detail: string;
  image: string;
  price?: number;
  priceDisplay?: string;
}

export interface FeaturedMenuItem {
  id: string;
  name: string;
  category: string;
  price: number;
  priceDisplay: string;
  pricePerGram?: number;
  defaultGrams?: number;
  description: string;
  image: string;
  badge?: string;
  spicy?: boolean;
  variants?: FeaturedMenuVariant[];
}

export const RIBEYE_PRICE_PER_GRAM = 5.49;
export const RIBEYE_PRESET_GRAMS = [200, 250, 300, 350, 400] as const;

export function calcWeightPrice(grams: number, pricePerGram: number): number {
  if (!Number.isFinite(grams) || grams <= 0) return 0;
  return Math.round(grams * pricePerGram * 100) / 100;
}

export function formatPhp(amount: number): string {
  const rounded = Math.round(amount * 100) / 100;
  const hasCents = Math.abs(rounded - Math.trunc(rounded)) > 0.001;
  return `₱${rounded.toLocaleString('en-PH', {
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: hasCents ? 2 : 0,
  })}`;
}

export const FORKIES_INFO = {
  brand: "FORKIE'S",
  tagline: 'Elevated Comfort Food',
  formerName: 'Formerly Brand X Burgers',
  phone: '043-984-7859',
  phoneHref: 'tel:+63439847859',
  socialHandle: '@forkiesph',
  addressLine1: 'Unit C, Villa C Building, National Road',
  addressLine2: 'Brgy. Balagtas, Batangas City, 4200 Batangas',
  hours: '10:00 AM – 2:00 AM',
  hoursShort: '10 AM – 2 AM',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Forkies+Villa+C+Building+National+Road+Balagtas+Batangas+City',
  grabFoodUrl: 'https://food.grab.com/ph/en/restaurants?search=Forkie%27s+Batangas',
  foodpandaUrl: 'https://www.foodpanda.ph/restaurants/new?query=Forkie%27s+Batangas',
  facebookUrl: 'https://www.facebook.com/forkiesph',
  instagramUrl: 'https://www.instagram.com/forkiesph',
  tiktokUrl: 'https://www.tiktok.com/@forkiesph',
};

export const HERO_BURGER_LAYERS: BurgerLayerHotspot[] = [
  {
    id: 'brioche',
    label: 'Sesame Brioche',
    shortLabel: 'Brioche',
    detail: 'Butter-griddled golden crown brushed warm to hold heavy juices without going soft.',
    dotX: 57,
    dotY: 28,
    side: 'right',
    cardOffsetY: 18,
  },
  {
    id: 'dressing',
    label: 'Signature Dressing',
    shortLabel: 'Dressing',
    detail: "Forkie's house tangy-savory burger dressing layered top and bottom.",
    dotX: 59,
    dotY: 42,
    side: 'right',
    cardOffsetY: 38,
  },
  {
    id: 'cheese',
    label: 'American Cheese',
    shortLabel: 'Cheese',
    detail: 'Steamed directly onto the searing Angus patty for a molten cheddar drape.',
    dotX: 67,
    dotY: 53,
    side: 'right',
    cardOffsetY: 58,
  },
  {
    id: 'angus',
    label: 'Imported Angus',
    shortLabel: 'Angus',
    detail: 'Freshly ground, seasoned, and heavy-pan seared for a deep Maillard crust.',
    dotX: 55,
    dotY: 60,
    side: 'right',
    cardOffsetY: 78,
  },
  {
    id: 'onions',
    label: 'Caramelized Onions',
    shortLabel: 'Onions',
    detail: 'Slow-browned sweet onions paired with crisp lettuce and fresh cucumber.',
    dotX: 35,
    dotY: 47,
    side: 'left',
    cardOffsetY: 44,
  },
];

// Official 6 Wing Glazes printed on Forkie's Full Menu (Bar Bites · ₱348)
export const WING_FLAVORS: WingFlavor[] = [
  {
    id: 'honey-sriracha',
    name: 'Honey Sriracha',
    badge: 'Bestseller',
    tagline: 'Sticky heat meets caramelized sweetness.',
    description:
      'Crisp golden wings tossed piping hot in wildflower honey and fiery red sriracha reduction. Batangas City’s #1 late-night repeat order.',
    heat: 84,
    sweet: 68,
    savory: 76,
    image: '/assets/images/wings-honey-sriracha.jpg',
    accentHex: '#E85D2A',
    price6pc: 348,
  },
  {
    id: 'soy-garlic',
    name: 'Soy Garlic',
    tagline: 'Savory-sweet umami lacquer with crisp skin.',
    description:
      'A caramelized soy, toasted garlic, and ginger glaze that clings to every ridge without losing the crunch.',
    heat: 18,
    sweet: 64,
    savory: 92,
    image: '/assets/images/wings-honey-sriracha.jpg',
    accentHex: '#D97736',
    price6pc: 348,
  },
  {
    id: 'garlic-parmesan',
    name: 'Garlic Parmesan',
    tagline: 'Roasted garlic butter & nutty aged parmesan.',
    description:
      'Double-crunch wings drenched in browned garlic butter, grated parmesan, and cracked black pepper. Zero burn, all comfort.',
    heat: 12,
    sweet: 24,
    savory: 96,
    image: '/assets/images/wings-salted-egg-garlic.jpg',
    accentHex: '#F2B84B',
    price6pc: 348,
  },
  {
    id: 'spicy-buffalo',
    name: 'Spicy Buffalo',
    badge: 'Fiery Kick',
    tagline: 'Classic fiery tang with buttery finish.',
    description:
      'Our house cayenne-vinegar buffalo glaze balanced with rich butter—built to be dipped straight into cool house ranch.',
    heat: 92,
    sweet: 14,
    savory: 78,
    image: '/assets/images/wings-honey-sriracha.jpg',
    accentHex: '#E24A24',
    price6pc: 348,
  },
  {
    id: 'honey-bbq',
    name: 'Honey BBQ',
    tagline: 'Smoky hickory depth with sweet gloss.',
    description:
      'Slow-simmered smoky barbecue glaze kissed with golden honey for an easygoing crowd-pleaser.',
    heat: 28,
    sweet: 82,
    savory: 80,
    image: '/assets/images/wings-honey-sriracha.jpg',
    accentHex: '#C95B2B',
    price6pc: 348,
  },
  {
    id: 'honey-mustard',
    name: 'Honey Mustard',
    tagline: 'Bright tangy mustard meets mellow honey.',
    description:
      'Creamy whole-grain tang rounded out with floral sweetness—refreshing alongside crisp cucumber sticks.',
    heat: 16,
    sweet: 72,
    savory: 74,
    image: '/assets/images/wings-salted-egg-garlic.jpg',
    accentHex: '#E3A93B',
    price6pc: 348,
  },
];

// Visual Spotlight Cards synced to official Forkie's Full Menu pricing
export const FEATURED_DISHES: FeaturedMenuItem[] = [
  {
    id: 'premium-cheese-burger',
    name: 'Premium Cheese Burger',
    category: 'Burgers & Sandwiches',
    price: 358,
    priceDisplay: '₱358',
    badge: 'Bestseller',
    description:
      "Fresh-ground heavy-pan Angus patty, melted American cheese, caramelized onions, crisp veggies & Forkie's signature dressing.",
    image: '/assets/images/hero-angus-burger.jpg?v=2',
  },
  {
    id: 'surf-n-turf-burger',
    name: 'Surf N Turf Burger',
    category: 'Burgers & Sandwiches',
    price: 469,
    priceDisplay: '₱469',
    badge: 'New',
    description:
      "Heavy-pan seared Angus patty and plump seasoned shrimp over crisp lettuce, white onion, 2 cucumber slices, fresh diced pico & Forkie's house burger dressing.",
    image: '/assets/images/surf-n-turf-burger.jpg',
  },
  {
    id: 'angus-ribeye-steak',
    name: 'Angus Ribeye Steak',
    category: 'Signature Steaks',
    price: calcWeightPrice(250, RIBEYE_PRICE_PER_GRAM),
    priceDisplay: '₱5.49 / g',
    pricePerGram: RIBEYE_PRICE_PER_GRAM,
    defaultGrams: 250,
    badge: '₱5.49 / Gram',
    description:
      'Marbled Angus Ribeye seared to your doneness with garlic butter, fries & gravy—priced by weight (grams × ₱5.49).',
    image: '/assets/images/angus-ribeye-steak.jpg?v=2',
  },
  {
    id: 'chicken-wings-6pc',
    name: 'Chicken Wings (6 pcs)',
    category: 'Appetizers · Bar Bites',
    price: 348,
    priceDisplay: '₱348',
    badge: 'Bestseller',
    spicy: true,
    description:
      'Six crisp wings in Soy Garlic, Garlic Parmesan, Honey Mustard, Honey BBQ, Honey Sriracha, or Spicy Buffalo.',
    image: '/assets/images/wings-honey-sriracha.jpg',
  },
  {
    id: 'braised-beef-noodles',
    name: 'Braised Beef Noodles',
    category: 'Pasta & Noodles',
    price: 209,
    priceDisplay: '₱209 / ₱349',
    badge: 'New · Small / Big',
    description:
      'Solo-sized bowl of slow-braised beef, our signature noodles, bok choy & scallions in rich chili-kissed amber broth.',
    image: '/assets/images/braised-beef-noodles-small.jpg?v=3',
    variants: [
      {
        id: 'small',
        label: 'Small Bowl',
        shortTag: 'Small Bowl',
        detail:
          'Solo-sized bowl of slow-braised beef, our signature noodles, bok choy & scallions in rich chili-kissed amber broth.',
        image: '/assets/images/braised-beef-noodles-small.jpg?v=3',
        price: 209,
        priceDisplay: '₱209',
      },
      {
        id: 'big',
        label: 'Big Bowl',
        shortTag: 'Big Bowl',
        detail:
          'Hearty full-size bowl of slow-braised beef, our signature noodles, bok choy & scallions in rich chili-kissed amber broth.',
        image: '/assets/images/braised-beef-noodles-big.jpg?v=3',
        price: 349,
        priceDisplay: '₱349',
      },
    ],
  },
  {
    id: 'pan-seared-dumplings',
    name: 'Pan-Seared Dumplings',
    category: 'Appetizers · Sharing',
    price: 189,
    priceDisplay: '₱189',
    badge: 'Pan-Seared',
    description:
      'Eight crisp golden-bottomed dumplings finished with fresh scallions and served hot with house soy-chili dipping sauce.',
    image: '/assets/images/pan-seared-dumplings.jpg',
  },
  {
    id: 'steak-breakfast-burrito',
    name: 'Steak Breakfast Burrito',
    category: 'Salad & Wrap',
    price: 399,
    priceDisplay: '₱399',
    badge: 'Bestseller',
    description:
      'Grilled tortilla loaded with seared steak, melted cheese, savory rice, and all-day breakfast comfort.',
    image: '/assets/images/burrito-angus-cut.jpg',
  },
  {
    id: 'boneless-fried-chicken',
    name: 'Boneless Fried Chicken',
    category: 'Rice Plates',
    price: 348,
    priceDisplay: '₱348',
    badge: 'With Rice · Bestseller',
    description:
      'Extra-crispy herb-dusted boneless fried chicken fillet served hot with steamed white rice, creamy coleslaw & house gravy.',
    image: '/assets/images/boneless-fried-chicken.jpg',
  },
];

export const FULL_MENU_CATEGORIES: FullMenuCategory[] = [
  'Signature Steaks',
  'Burgers & Sandwiches',
  'Appetizers',
  'Rice Plates',
  'Everyday Favorites',
  'Pasta & Noodles',
  'Seafood',
  'Salad & Wrap',
  'Breakfast & Brunch',
  'Desserts',
  'Drinks',
];

export const STEAK_SIDES = [
  { name: 'Mashed Potato', price: 89 },
  { name: 'Buttered Veggies', price: 65 },
  { name: 'Coleslaw', price: 75 },
  { name: 'Cheesy Corn', price: 99 },
  { name: 'Egg', price: 25 },
  { name: 'Plain Rice', price: 35 },
  { name: 'Spicy Fried Rice', price: 99 },
  { name: 'Egg Garlic Fried Rice', price: 99 },
];

export const OFFICIAL_FULL_MENU: OfficialMenuItem[] = [
  // SIGNATURE STEAKS
  { id: 'steak-tapa', name: 'Steak Tapa', category: 'Signature Steaks', price: 350, priceDisplay: '₱350', bestseller: true, image: '/assets/images/angus-ribeye-steak.jpg?v=2' },
  { id: 'brazilian-steak-plate', name: 'Brazilian Steak Plate', category: 'Signature Steaks', price: 359, priceDisplay: '₱359 / ₱569', bestseller: true, note: 'Regular / Large', image: '/assets/images/angus-ribeye-steak.jpg?v=2' },
  { id: 'wagyu-steak-plate', name: 'Wagyu Steak Plate', category: 'Signature Steaks', price: 599, priceDisplay: '₱599 / ₱999', bestseller: true, note: 'Regular / Large', image: '/assets/images/angus-ribeye-steak.jpg?v=2' },

  // BURGERS & SANDWICHES
  { id: 'premium-cheese-burger', name: 'Premium Cheese Burger', category: 'Burgers & Sandwiches', price: 358, priceDisplay: '₱358', bestseller: true, image: '/assets/images/hero-angus-burger.jpg?v=2' },
  { id: 'surf-n-turf-burger', name: 'Surf N Turf Burger', category: 'Burgers & Sandwiches', price: 469, priceDisplay: '₱469', bestseller: true, note: 'New · Angus patty, seasoned shrimp, crisp lettuce, white onion, 2 cucumber slices, diced pico & house burger dressing', image: '/assets/images/surf-n-turf-burger.jpg' },
  { id: 'premium-bacon-cheese-burger', name: 'Premium Bacon Cheese Burger', category: 'Burgers & Sandwiches', price: 418, priceDisplay: '₱418', image: '/assets/images/hero-angus-burger.jpg?v=2' },
  { id: 'premium-chili-carne-burger', name: 'Premium Chili Carne Burger', category: 'Burgers & Sandwiches', price: 443, priceDisplay: '₱443', image: '/assets/images/hero-angus-burger.jpg?v=2' },
  { id: 'forkies-cheesesteak-sandwich', name: "Forkie's Cheesesteak Sandwich", category: 'Burgers & Sandwiches', price: 379, priceDisplay: '₱379', bestseller: true, image: '/assets/images/hero-angus-burger.jpg?v=2' },
  { id: 'colossal-chicken-sandwich', name: 'Colossal Chicken Sandwich', category: 'Burgers & Sandwiches', price: 357, priceDisplay: '₱357', bestseller: true, image: '/assets/images/rice-meal-chicken-strips.jpg' },
  { id: 'angus-beef-hotdog-sandwich', name: 'Angus Beef Hotdog Sandwich', category: 'Burgers & Sandwiches', price: 373, priceDisplay: '₱373', image: '/assets/images/hero-angus-burger.jpg?v=2' },
  { id: 'premium-breakfast-burger', name: 'Premium Breakfast Burger', category: 'Burgers & Sandwiches', price: 462, priceDisplay: '₱462', image: '/assets/images/hero-angus-burger.jpg?v=2' },

  // APPETIZERS — SHARING PLATES
  { id: 'pan-seared-dumplings', name: 'Pan-Seared Dumplings', category: 'Appetizers', subGroup: 'Sharing Plates', price: 189, priceDisplay: '₱189', bestseller: true, note: 'Golden pan-seared dumplings w/ scallions & soy-chili dip', image: '/assets/images/pan-seared-dumplings.jpg' },
  { id: 'mozzarella-sticks', name: 'Mozzarella Sticks', category: 'Appetizers', subGroup: 'Sharing Plates', price: 349, priceDisplay: '₱349', image: '/assets/images/rice-meal-chicken-strips.jpg' },
  { id: 'nachos', name: 'Nachos', category: 'Appetizers', subGroup: 'Sharing Plates', price: 349, priceDisplay: '₱349', image: '/assets/images/burrito-angus-cut.jpg' },
  { id: 'chicken-fingers-chips', name: 'Chicken Fingers & Chips', category: 'Appetizers', subGroup: 'Sharing Plates', price: 350, priceDisplay: '₱350', bestseller: true, image: '/assets/images/rice-meal-chicken-strips.jpg' },
  { id: '4-cheese-quesadilla', name: '4-Cheese Quesadilla', category: 'Appetizers', subGroup: 'Sharing Plates', price: 258, priceDisplay: '₱258', image: '/assets/images/burrito-angus-cut.jpg' },
  { id: 'meat-cheese-quesadilla', name: 'Meat & Cheese Quesadilla', category: 'Appetizers', subGroup: 'Sharing Plates', price: 291, priceDisplay: '₱291', image: '/assets/images/burrito-angus-cut.jpg' },
  { id: '2-cheese-fries', name: '2-Cheese Fries', category: 'Appetizers', subGroup: 'Sharing Plates', price: 230, priceDisplay: '₱230', image: '/assets/images/rice-meal-chicken-strips.jpg' },
  { id: 'bbq-bacon-fries', name: 'BBQ Bacon Fries', category: 'Appetizers', subGroup: 'Sharing Plates', price: 220, priceDisplay: '₱220', image: '/assets/images/rice-meal-chicken-strips.jpg' },
  { id: 'chili-carne-fries', name: 'Chili Carne Fries', category: 'Appetizers', subGroup: 'Sharing Plates', price: 250, priceDisplay: '₱250', spicy: true, image: '/assets/images/rice-meal-chicken-strips.jpg' },
  { id: 'app-chicken-spring-rolls', name: 'Chicken Spring Rolls', category: 'Appetizers', subGroup: 'Sharing Plates', price: 189, priceDisplay: '₱189', image: '/assets/images/rice-meal-chicken-strips.jpg' },

  // APPETIZERS — BAR BITES
  { id: 'chicken-wings-6pc', name: 'Chicken Wings (6pcs)', category: 'Appetizers', subGroup: 'Bar Bites', price: 348, priceDisplay: '₱348', bestseller: true, note: 'Soy Garlic, Garlic Parmesan, Honey Mustard, Honey BBQ, Honey Sriracha, Spicy Buffalo', image: '/assets/images/wings-honey-sriracha.jpg' },
  { id: 'salt-pepper-squid', name: 'Salt & Pepper Squid', category: 'Appetizers', subGroup: 'Bar Bites', price: 259, priceDisplay: '₱259', image: '/assets/images/wings-salted-egg-garlic.jpg' },
  { id: 'chicharon-bulaklak', name: 'Chicharon Bulaklak', category: 'Appetizers', subGroup: 'Bar Bites', price: 189, priceDisplay: '₱189', bestseller: true, image: '/assets/images/wings-salted-egg-garlic.jpg' },
  { id: 'pork-skin-chicharon', name: 'Pork Skin Chicharon', category: 'Appetizers', subGroup: 'Bar Bites', price: 189, priceDisplay: '₱189', image: '/assets/images/wings-salted-egg-garlic.jpg' },
  { id: 'crispy-chicken-skin', name: 'Crispy Chicken Skin', category: 'Appetizers', subGroup: 'Bar Bites', price: 189, priceDisplay: '₱189', image: '/assets/images/rice-meal-chicken-strips.jpg' },
  { id: 'forkies-chicken-feet', name: "Forkie's Chicken Feet", category: 'Appetizers', subGroup: 'Bar Bites', price: 189, priceDisplay: '₱189', image: '/assets/images/wings-honey-sriracha.jpg' },

  // RICE PLATES
  { id: 'bacon-bagnet', name: 'Bacon Bagnet', category: 'Rice Plates', price: 299, priceDisplay: '₱299', bestseller: true, image: '/assets/images/rice-meal-chicken-strips.jpg' },
  { id: 'lechon-kawali', name: 'Lechon Kawali', category: 'Rice Plates', price: 299, priceDisplay: '₱299', image: '/assets/images/rice-meal-chicken-strips.jpg' },
  { id: 'boneless-fried-chicken', name: 'Boneless Fried Chicken', category: 'Rice Plates', price: 348, priceDisplay: '₱348', bestseller: true, note: 'Served with steamed rice, creamy coleslaw & house gravy', image: '/assets/images/boneless-fried-chicken.jpg' },
  { id: 'grilled-liempo', name: 'Grilled Liempo', category: 'Rice Plates', price: 327, priceDisplay: '₱327', image: '/assets/images/craft-heavy-pan-sear.jpg' },
  { id: 'crispy-kare-kare', name: 'Crispy Kare-Kare', category: 'Rice Plates', price: 335, priceDisplay: '₱335', bestseller: true, image: '/assets/images/rice-meal-chicken-strips.jpg' },
  { id: 'crispy-binagoongan', name: 'Crispy Binagoongan', category: 'Rice Plates', price: 314, priceDisplay: '₱314', bestseller: true, image: '/assets/images/rice-meal-chicken-strips.jpg' },
  { id: 'creamy-angus-beef', name: 'Creamy Angus Beef', category: 'Rice Plates', price: 359, priceDisplay: '₱359', image: '/assets/images/angus-ribeye-steak.jpg?v=2' },
  { id: 'cordon-bleu', name: 'Cordon Bleu', category: 'Rice Plates', price: 348, priceDisplay: '₱348', image: '/assets/images/rice-meal-chicken-strips.jpg' },
  { id: 'crispy-sinigang', name: 'Crispy Sinigang', category: 'Rice Plates', price: 335, priceDisplay: '₱335', image: '/assets/images/rice-meal-chicken-strips.jpg' },

  // EVERYDAY FAVORITES (Served with Rice)
  { id: 'orange-chicken', name: 'Orange Chicken', category: 'Everyday Favorites', price: 169, priceDisplay: '₱169', note: 'Served with Rice', image: '/assets/images/rice-meal-chicken-strips.jpg' },
  { id: 'lemon-pepper-chicken', name: 'Lemon Pepper Chicken', category: 'Everyday Favorites', price: 169, priceDisplay: '₱169', note: 'Served with Rice', image: '/assets/images/rice-meal-chicken-strips.jpg' },
  { id: 'honey-butter-chicken', name: 'Honey Butter Chicken', category: 'Everyday Favorites', price: 169, priceDisplay: '₱169', note: 'Served with Rice', image: '/assets/images/rice-meal-chicken-strips.jpg' },
  { id: 'sweet-sour-chicken', name: 'Sweet & Sour Chicken', category: 'Everyday Favorites', price: 219, priceDisplay: '₱219', bestseller: true, note: 'Served with Rice', image: '/assets/images/rice-meal-chicken-strips.jpg' },
  { id: 'ef-chicken-spring-rolls', name: 'Chicken Spring Rolls', category: 'Everyday Favorites', price: 169, priceDisplay: '₱169', note: 'Served with Rice', image: '/assets/images/rice-meal-chicken-strips.jpg' },
  { id: 'crispy-breaded-pork', name: 'Crispy Breaded Pork', category: 'Everyday Favorites', price: 179, priceDisplay: '₱179', note: 'Served with Rice', image: '/assets/images/rice-meal-chicken-strips.jpg' },
  { id: 'pork-bistek', name: 'Pork Bistek', category: 'Everyday Favorites', price: 189, priceDisplay: '₱189', note: 'Served with Rice', image: '/assets/images/craft-heavy-pan-sear.jpg' },

  // PASTA & NOODLES
  { id: 'braised-beef-noodles-small', name: 'Braised Beef Noodles (Small Bowl)', category: 'Pasta & Noodles', subGroup: 'Braised Beef Noodles', price: 209, priceDisplay: '₱209', bestseller: true, note: 'Solo-sized bowl · slow-braised beef, signature noodles, rich chili broth, bok choy & scallions', image: '/assets/images/braised-beef-noodles-small.jpg?v=3', showThumb: true },
  { id: 'braised-beef-noodles-big', name: 'Braised Beef Noodles (Big Bowl)', category: 'Pasta & Noodles', subGroup: 'Braised Beef Noodles', price: 349, priceDisplay: '₱349', bestseller: true, note: 'Hearty full-size bowl · slow-braised beef, signature noodles, rich chili broth, bok choy & scallions', image: '/assets/images/braised-beef-noodles-big.jpg?v=3', showThumb: true },
  { id: 'spaghetti-meatballs', name: 'Spaghetti w/ Meatballs', category: 'Pasta & Noodles', subGroup: 'Pasta', price: 249, priceDisplay: '₱249', image: '/assets/images/craft-heavy-pan-sear.jpg' },
  { id: 'creamy-carbonara', name: 'Creamy Carbonara', category: 'Pasta & Noodles', subGroup: 'Pasta', price: 315, priceDisplay: '₱315', image: '/assets/images/wings-salted-egg-garlic.jpg' },
  { id: 'chicken-alfredo', name: 'Chicken Alfredo', category: 'Pasta & Noodles', subGroup: 'Pasta', price: 306, priceDisplay: '₱306', bestseller: true, image: '/assets/images/wings-salted-egg-garlic.jpg' },
  { id: 'aglio-e-olio', name: 'Aglio e Olio', category: 'Pasta & Noodles', subGroup: 'Pasta', price: 206, priceDisplay: '₱206', image: '/assets/images/wings-salted-egg-garlic.jpg' },
  { id: 'lasagna', name: 'Lasagna', category: 'Pasta & Noodles', subGroup: 'Pasta', price: 372, priceDisplay: '₱372', bestseller: true, image: '/assets/images/craft-heavy-pan-sear.jpg' },
  { id: 'creamy-pesto', name: 'Creamy Pesto', category: 'Pasta & Noodles', subGroup: 'Pasta', price: 315, priceDisplay: '₱315', image: '/assets/images/wings-salted-egg-garlic.jpg' },
  { id: 'creamy-salted-egg-pasta-shrimp', name: 'Creamy Salted Egg Pasta w/ Shrimp', category: 'Pasta & Noodles', subGroup: 'Pasta', price: 308, priceDisplay: '₱308', image: '/assets/images/wings-salted-egg-garlic.jpg' },

  // SEAFOOD
  { id: 'sinigang-na-hipon', name: 'Sinigang na Hipon', category: 'Seafood', price: 429, priceDisplay: '₱429', image: '/assets/images/wings-salted-egg-garlic.jpg' },
  { id: 'singaporean-cereal-prawn', name: 'Singaporean Cereal Prawn', category: 'Seafood', price: 489, priceDisplay: '₱489', bestseller: true, image: '/assets/images/wings-salted-egg-garlic.jpg' },
  { id: 'salted-egg-shrimp', name: 'Salted Egg Shrimp', category: 'Seafood', price: 489, priceDisplay: '₱489', image: '/assets/images/wings-salted-egg-garlic.jpg' },
  { id: 'butter-garlic-shrimp', name: 'Butter Garlic Shrimp', category: 'Seafood', price: 469, priceDisplay: '₱469', image: '/assets/images/wings-salted-egg-garlic.jpg' },

  // SALAD & WRAP
  { id: 'forkies-caesar-salad', name: "Forkie's Caesar Salad", category: 'Salad & Wrap', price: 329, priceDisplay: '₱329', image: '/assets/images/burrito-angus-cut.jpg' },
  { id: 'chicken-salad-wrap', name: 'Chicken Salad Wrap', category: 'Salad & Wrap', price: 289, priceDisplay: '₱289', image: '/assets/images/burrito-angus-cut.jpg' },
  { id: 'forkies-burrito', name: "Forkie's Burrito", category: 'Salad & Wrap', price: 354, priceDisplay: '₱354', note: 'Chicken or Beef', image: '/assets/images/burrito-angus-cut.jpg' },
  { id: 'steak-breakfast-burrito', name: 'Steak Breakfast Burrito', category: 'Salad & Wrap', price: 399, priceDisplay: '₱399', bestseller: true, image: '/assets/images/burrito-angus-cut.jpg' },

  // BREAKFAST & BRUNCH (Served with Rice, Eggs and Veggies)
  { id: 'forkies-bacon-eggs', name: "Forkie's Bacon & Eggs", category: 'Breakfast & Brunch', price: 269, priceDisplay: '₱269', note: 'Served with Rice, Eggs & Veggies', image: '/assets/images/craft-heavy-pan-sear.jpg' },
  { id: 'angus-beef-hotdog-brunch', name: 'Angus Beef Hotdog', category: 'Breakfast & Brunch', price: 269, priceDisplay: '₱269', note: 'Served with Rice, Eggs & Veggies', image: '/assets/images/craft-heavy-pan-sear.jpg' },
  { id: 'brunch-steak-tapa', name: 'Steak Tapa (Brunch Plate)', category: 'Breakfast & Brunch', price: 350, priceDisplay: '₱350', bestseller: true, note: 'Served with Rice, Eggs & Veggies', image: '/assets/images/angus-ribeye-steak.jpg?v=2' },

  // DESSERTS
  { id: 'tiramisu', name: 'Tiramisu', category: 'Desserts', price: 169, priceDisplay: '₱169', image: '/assets/images/balagtas-diner-night.jpg' },
  { id: 'mango-graham', name: 'Mango Graham', category: 'Desserts', price: 169, priceDisplay: '₱169', image: '/assets/images/balagtas-diner-night.jpg' },

  // DRINKS
  { id: 'forkies-fruit-soda', name: "Forkie's Fruit Soda", category: 'Drinks', subGroup: "Forkie's Specials", price: 120, priceDisplay: '₱120', image: '/assets/images/balagtas-diner-night.jpg' },
  { id: 'smoothies', name: 'Smoothies', category: 'Drinks', subGroup: "Forkie's Specials", price: 150, priceDisplay: '₱150', image: '/assets/images/balagtas-diner-night.jpg' },
  { id: 'iced-tea', name: 'Iced Tea', category: 'Drinks', subGroup: 'Refreshers', price: 65, priceDisplay: '₱65 / ₱150', note: 'Glass / Pitcher', image: '/assets/images/balagtas-diner-night.jpg' },
  { id: 'juice-of-the-day', name: 'Juice of the Day', category: 'Drinks', subGroup: 'Refreshers', price: 70, priceDisplay: '₱70', image: '/assets/images/balagtas-diner-night.jpg' },
  { id: 'pineapple-juice', name: 'Pineapple Juice', category: 'Drinks', subGroup: 'Refreshers', price: 90, priceDisplay: '₱90', image: '/assets/images/balagtas-diner-night.jpg' },
  { id: 'soda-in-can', name: 'Soda in Can', category: 'Drinks', subGroup: 'Refreshers', price: 90, priceDisplay: '₱90', image: '/assets/images/balagtas-diner-night.jpg' },
  { id: 'bottled-water', name: 'Bottled Water', category: 'Drinks', subGroup: 'Refreshers', price: 30, priceDisplay: '₱30', image: '/assets/images/balagtas-diner-night.jpg' },
  { id: 'iced-coffee', name: 'Iced Coffee', category: 'Drinks', subGroup: 'Coffee & Hot Drinks', price: 110, priceDisplay: '₱110', image: '/assets/images/balagtas-diner-night.jpg' },
  { id: 'hot-coffee', name: 'Hot Coffee', category: 'Drinks', subGroup: 'Coffee & Hot Drinks', price: 90, priceDisplay: '₱90', image: '/assets/images/balagtas-diner-night.jpg' },
  { id: 'hot-tea', name: 'Hot Tea', category: 'Drinks', subGroup: 'Coffee & Hot Drinks', price: 99, priceDisplay: '₱99', image: '/assets/images/balagtas-diner-night.jpg' },
  { id: 'hot-choco', name: 'Hot Choco', category: 'Drinks', subGroup: 'Coffee & Hot Drinks', price: 110, priceDisplay: '₱110', image: '/assets/images/balagtas-diner-night.jpg' },
  { id: 'san-miguel-beer', name: 'San Miguel Beer / San Mig Light', category: 'Drinks', subGroup: 'Beer', price: 110, priceDisplay: '₱110', image: '/assets/images/balagtas-diner-night.jpg' },
];

export const REEL_CHAPTERS = [
  { label: '01 · Cast-Iron Sear', dish: 'Signature Steaks & Angus', timeRange: '0:00 – 0:03' },
  { label: '02 · The Icon', dish: 'Premium Cheese Burger · ₱358', timeRange: '0:03 – 0:06' },
  { label: '03 · Six Glazes', dish: 'Chicken Wings (6pcs) · ₱348', timeRange: '0:06 – 0:09' },
  { label: '04 · Wrapped Hot', dish: 'Steak Breakfast Burrito · ₱399', timeRange: '0:09 – 0:12' },
];

export type FeedbackTag = 'Burgers' | 'Wings' | 'Steaks' | 'Dine-In' | 'Rice Plates';

export interface CustomerFeedback {
  id: string;
  author: string;
  location: string;
  visitType: 'Dine-In' | 'Pick-Up' | 'Delivery';
  rating: number;
  dishOrdered: string;
  tag: FeedbackTag;
  comment: string;
  dateLabel: string;
}

export const FEEDBACK_DISH_OPTIONS: { label: string; tag: FeedbackTag }[] = [
  { label: 'Premium Cheese Burger (₱358)', tag: 'Burgers' },
  { label: 'Surf N Turf Burger (₱469)', tag: 'Burgers' },
  { label: 'Braised Beef Noodles (₱209 / ₱349)', tag: 'Dine-In' },
  { label: 'Chicken Wings (6pcs · ₱348)', tag: 'Wings' },
  { label: 'Angus Ribeye Steak (₱5.49 / g)', tag: 'Steaks' },
  { label: 'Wagyu / Brazilian Steak Plate', tag: 'Steaks' },
  { label: 'Boneless Fried Chicken (₱348)', tag: 'Rice Plates' },
  { label: 'Bacon Bagnet / Rice Plates', tag: 'Rice Plates' },
  { label: 'Steak Breakfast Burrito (₱399)', tag: 'Burgers' },
  { label: 'Pan-Seared Dumplings (₱189)', tag: 'Dine-In' },
  { label: 'Pasta / Seafood / Everyday Favorites', tag: 'Dine-In' },
];

