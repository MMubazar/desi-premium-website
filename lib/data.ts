// Catalog for Oasis Pizza. Prices are in INR and are the single source of truth:
// the /api/checkout route re-prices every cart line from this file.

export const img = (id: string, w = 800) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=75`;

export const IMG = {
  margherita: "1574071318508-1cdbab80d002",
  truffle: "1620374645310-f9d97e733268",
  periPeri: "1565299624946-b28f40a0ae38",
  pesto: "1593560708920-61dd98c46a4e",
  farmhouse: "1574126154517-d1e0d89ef734",
  bbq: "1590947132387-155cc02f3212",
  burrata: "1604068549290-dea0e4a305ca",
  bianca: "1571997478779-2adcbbe9ab2f",
  corn: "1565958011703-44f9829ba187",
  slice: "1513104890138-7c749659a591",
  stretch: "1595708684082-a173bb3a06c5",
  rustic: "1600028068383-ea11a7a101f3",
  board: "1594007654729-407eedc4be65",
  fresh: "1598023696416-0193a0bcd302",
  veggie: "1595854341625-f33ee10dbf94",
  wood: "1576458088443-04a19bb13da6",
  cheese: "1520201163981-8cc95007dd2a",
  ovenFire: "1579751626657-72bc17010498",
  chef: "1600565193348-f74bd3c7ccdf",
  bread: "1509440159596-0249088772ff",
  croissant: "1555507036-ab1f4038808a",
  drinks: "1551024709-8f23befc6f87",
  tiramisu: "1571877227200-a0d98ea607e9",
  breads: "1608198093002-ad4e005484ec",
  spices: "1506368249639-73a05d6f6488",
  kitchen: "1514933651103-005eec06c04b",
  arugula: "1588315029754-2dd089d39a1a",
};

export type Category = "signature" | "artisan" | "spicy" | "cheese" | "sides" | "desserts";

export type Product = {
  id: string;
  name: string;
  price: number;
  img: string;
  crust: string; // short subtitle e.g. "Classic Hand-Tossed · Fresh Bocconcini"
  desc: string;
  toppings: string[];
  tags: string[];
  categories: Category[];
  kind: "pizza" | "side" | "drink" | "dessert";
  moods?: string[];
};

export const PRODUCTS: Product[] = [
  {
    id: "margherita-superiore",
    name: "Margherita Superiore",
    price: 349,
    img: IMG.margherita,
    crust: "Classic Hand-Tossed · Fresh Bocconcini",
    desc: "Wood-fired sourdough crust topped with sweet San Marzano marinara, fresh Bocconcini mozzarella, aromatic basil, and sun-dried tomatoes.",
    toppings: ["Fresh Baby Spinach", "Sun-dried Tomato", "Genovese Basil"],
    tags: ["Pure Veg", "Chef Special", "Italian Classic"],
    categories: ["signature", "cheese"],
    kind: "pizza",
    moods: ["family", "sourdough"],
  },
  {
    id: "truffle-cremini-melt",
    name: "Truffle Cremini Melt",
    price: 429,
    img: IMG.truffle,
    crust: "Italian Thin Crust · Whole Milk Mozzarella",
    desc: "Crisp Roman thin crust brushed with creamy garlic alfredo, layered with whole milk mozzarella, sautéed cremini wild mushrooms, baby spinach, and sweet onions.",
    toppings: ["Cremini Wild Mushrooms", "Fresh Baby Spinach", "Caramelized Red Onions"],
    tags: ["Pure Veg", "Gourmet White", "Vegetarian"],
    categories: ["signature", "cheese"],
    kind: "pizza",
    moods: ["late", "family"],
  },
  {
    id: "fiery-peri-peri-paneer",
    name: "Fiery Peri-Peri Paneer",
    price: 479,
    img: IMG.periPeri,
    crust: "Double Cheese Burst · Sharp Cheddar Blend",
    desc: "Double cheese burst crust loaded with fiery Calabrian peri-peri, marinated herbed paneer, roasted bell peppers, and pickled jalapeños.",
    toppings: ["Marinated Herbed Paneer", "Roasted Bell Peppers", "Pickled Jalapeños"],
    tags: ["Pure Veg", "Hot & Spicy", "Bestseller"],
    categories: ["signature", "spicy", "cheese"],
    kind: "pizza",
    moods: ["spice", "late"],
  },
  {
    id: "verde-pesto-genovese",
    name: "Verde Pesto Genovese",
    price: 399,
    img: IMG.pesto,
    crust: "Rustic Whole Wheat · Whole Milk Mozzarella",
    desc: "Rustic whole wheat base swirled with Ligurian basil pesto, whole milk mozzarella, roasted bell peppers, Kalamata black olives, and fresh baby spinach.",
    toppings: ["Roasted Bell Peppers", "Kalamata Black Olives", "Fresh Baby Spinach"],
    tags: ["Pure Veg", "Herb Garden", "Artisan"],
    categories: ["artisan"],
    kind: "pizza",
    moods: ["family", "sourdough"],
  },
  {
    id: "rustic-farmhouse-garden",
    name: "Rustic Farmhouse Garden",
    price: 379,
    img: IMG.farmhouse,
    crust: "Classic Hand-Tossed · Whole Milk Mozzarella",
    desc: "Zesty San Marzano marinara under whole milk mozzarella, sweet golden corn, cremini mushrooms, roasted bell peppers, and caramelized red onions.",
    toppings: ["Sweet Golden Corn", "Cremini Wild Mushrooms", "Roasted Bell Peppers", "Caramelized Red Onions"],
    tags: ["Pure Veg", "Farm Fresh", "Garden"],
    categories: ["artisan"],
    kind: "pizza",
    moods: ["family"],
  },
  {
    id: "smoky-chipotle-bbq-fiesta",
    name: "Smoky Chipotle BBQ Fiesta",
    price: 449,
    img: IMG.bbq,
    crust: "Classic Hand-Tossed · Sharp Cheddar Blend",
    desc: "Classic crust smothered with bold smoky chipotle BBQ sauce, sharp cheddar, marinated herbed paneer, pickled jalapeños, and caramelized red onions.",
    toppings: ["Marinated Herbed Paneer", "Pickled Jalapeños", "Caramelized Red Onions"],
    tags: ["Pure Veg", "Smoky BBQ", "Spicy"],
    categories: ["artisan", "spicy"],
    kind: "pizza",
    moods: ["spice", "late"],
  },
  {
    id: "burrata-heirloom",
    name: "Burrata & Heirloom Basil Reserve",
    price: 469,
    img: IMG.burrata,
    crust: "Classic Hand-Tossed · Fresh Burrata",
    desc: "Creamy pulled burrata, blistered cherry tomato confit, and torn Genovese basil over a leopard-spotted sourdough rim.",
    toppings: ["Cherry Tomato Confit", "Genovese Basil", "Fresh Burrata"],
    tags: ["Pure Veg", "Reserve", "Cheese Melt"],
    categories: ["artisan", "cheese"],
    kind: "pizza",
    moods: ["sourdough"],
  },
  {
    id: "calabrian-diavola-veg",
    name: "Calabrian Diavola Veg",
    price: 459,
    img: IMG.wood,
    crust: "Italian Thin Crust · Smoked Provolone",
    desc: "Fiery Calabrian chilli oil, smoked provolone, charred red peppers, and pickled jalapeños finished with a hot honey drizzle.",
    toppings: ["Charred Red Peppers", "Pickled Jalapeños", "Hot Honey"],
    tags: ["Pure Veg", "Extra Hot", "Chef Special"],
    categories: ["spicy"],
    kind: "pizza",
    moods: ["spice"],
  },
  {
    id: "quattro-formaggi-bianca",
    name: "Quattro Formaggi Bianca",
    price: 489,
    img: IMG.cheese,
    crust: "Double Cheese Burst · Four Cheese",
    desc: "White pie loaded with mozzarella, sharp cheddar, fresh bocconcini, and artisan vegan cashew cheese, finished with cracked pepper.",
    toppings: ["Whole Milk Mozzarella", "Sharp Cheddar", "Fresh Bocconcini"],
    tags: ["Pure Veg", "Cheese Melt", "Indulgent"],
    categories: ["cheese"],
    kind: "pizza",
    moods: ["late", "family"],
  },
  // Sides, drinks, desserts
  {
    id: "truffle-garlic-knots",
    name: "Truffle Garlic Knots",
    price: 169,
    img: IMG.slice,
    crust: "4 pcs · Warm Marinara Dip",
    desc: "Warm braided dough knotted in white truffle butter & roasted confit garlic.",
    toppings: ["White Truffle Butter", "Confit Garlic"],
    tags: ["Side", "Bestseller"],
    categories: ["sides"],
    kind: "side",
  },
  {
    id: "wood-fired-focaccia",
    name: "Wood-Fired Focaccia",
    price: 189,
    img: IMG.stretch,
    crust: "Rosemary · Sea Salt",
    desc: "Sea salt & wild rosemary hearth bread served alongside crushed San Marzano.",
    toppings: ["Wild Rosemary", "Sea Salt"],
    tags: ["Side", "Hearth Bread"],
    categories: ["sides"],
    kind: "side",
  },
  {
    id: "sicilian-blood-lemonade",
    name: "Sicilian Blood Lemonade",
    price: 129,
    img: IMG.drinks,
    crust: "500 ml · Chilled",
    desc: "Sparkling Etna blood orange citrus, fresh crushed mint & raw cane sugar.",
    toppings: ["Blood Orange", "Fresh Mint"],
    tags: ["Drink", "Cooler"],
    categories: ["desserts"],
    kind: "drink",
  },
  {
    id: "espresso-tiramisu-cup",
    name: "Espresso Tiramisu Cup",
    price: 219,
    img: IMG.tiramisu,
    crust: "Eggless · Mascarpone",
    desc: "Velvety mascarpone and savoiardi soaked in espresso with dark cocoa over roast hazelnut.",
    toppings: ["Mascarpone", "Dark Cocoa"],
    tags: ["Dessert", "Eggless"],
    categories: ["desserts"],
    kind: "dessert",
  },
  {
    id: "calabrian-chilli-honey-dip",
    name: "Calabrian Chilli Honey Dip",
    price: 79,
    img: IMG.board,
    crust: "Dip · 60 ml",
    desc: "Wildflower golden honey infused with crushed smoky Calabria chillies.",
    toppings: ["Wildflower Honey", "Calabrian Chilli"],
    tags: ["Dip", "Spicy"],
    categories: ["sides", "spicy"],
    kind: "side",
  },
  {
    id: "charred-sweet-corn-ribs",
    name: "Charred Sweet Corn Ribs",
    price: 159,
    img: IMG.corn,
    crust: "Smoked Paprika · Lime",
    desc: "Oven-blistered corn ribs brushed with smoked paprika lime aioli.",
    toppings: ["Smoked Paprika", "Lime Aioli"],
    tags: ["Side", "Smoky"],
    categories: ["sides"],
    kind: "side",
  },
  {
    id: "pesto-mozzarella-bombs",
    name: "Pesto Mozzarella Bombs",
    price: 199,
    img: IMG.fresh,
    crust: "6 pcs · Dough Bombs",
    desc: "Crispy wood-baked dough spheres filled with oozing pesto & mozzarella.",
    toppings: ["Basil Pesto", "Mozzarella"],
    tags: ["Side", "Cheese Melt"],
    categories: ["sides", "cheese"],
    kind: "side",
  },
  {
    id: "roasted-garlic-aioli-dip",
    name: "Roasted Garlic Aioli Dip",
    price: 69,
    img: IMG.veggie,
    crust: "Dip · 60 ml",
    desc: "Whipped velvety garlic herb crust dipper finished with lemon zest.",
    toppings: ["Roasted Garlic", "Lemon Zest"],
    tags: ["Dip"],
    categories: ["sides"],
    kind: "side",
  },
];

export const byId = (id: string) => PRODUCTS.find((p) => p.id === id);

// Hero rotating table (first 6 signature pies)
export const HERO_IDS = [
  "margherita-superiore",
  "truffle-cremini-melt",
  "rustic-farmhouse-garden",
  "smoky-chipotle-bbq-fiesta",
  "fiery-peri-peri-paneer",
  "verde-pesto-genovese",
];

export const SIDE_IDS = [
  "truffle-garlic-knots",
  "wood-fired-focaccia",
  "sicilian-blood-lemonade",
  "espresso-tiramisu-cup",
  "calabrian-chilli-honey-dip",
  "charred-sweet-corn-ribs",
  "pesto-mozzarella-bombs",
  "roasted-garlic-aioli-dip",
];

export type Combo = {
  id: string;
  name: string;
  badge: string;
  items: string;
  itemIds: string[];
  price: number;
  was: number;
  rating: number;
  img: string;
};

export const COMBOS: Combo[] = [
  {
    id: "combo-hearth-box",
    name: "Hearth Margherita & Truffle Box",
    badge: "Chef's Pick",
    items: "Margherita Superiore · Garlic Knots · San Marzano Dip",
    itemIds: ["margherita-superiore", "truffle-garlic-knots", "calabrian-chilli-honey-dip"],
    price: 499,
    was: 689,
    rating: 4.9,
    img: IMG.periPeri,
  },
  {
    id: "combo-pesto-duo",
    name: "Truffle & Basil Pesto Duo",
    badge: "Signature",
    items: "Truffle Cremini Melt · Truffle Garlic Knots · Cooler",
    itemIds: ["truffle-cremini-melt", "truffle-garlic-knots", "sicilian-blood-lemonade"],
    price: 579,
    was: 727,
    rating: 4.9,
    img: IMG.slice,
  },
  {
    id: "combo-date-night",
    name: "Candles, Sourdough & Tiramisu",
    badge: "Date Night",
    items: "2 Wood-Fired Artisan Pizzas · Espresso Tiramisu Duo",
    itemIds: ["margherita-superiore", "verde-pesto-genovese", "espresso-tiramisu-cup", "espresso-tiramisu-cup"],
    price: 829,
    was: 1129,
    rating: 5.0,
    img: IMG.burrata,
  },
  {
    id: "combo-table-feast",
    name: "Fiery Peri-Peri Table Feast",
    badge: "Group",
    items: "3 Crowd-Favorite Pies · 2 Sicilian Lemonades · 4 Dips",
    itemIds: ["fiery-peri-peri-paneer", "smoky-chipotle-bbq-fiesta", "rustic-farmhouse-garden", "sicilian-blood-lemonade", "sicilian-blood-lemonade"],
    price: 1199,
    was: 1599,
    rating: 4.8,
    img: IMG.wood,
  },
];

export type Offer = {
  id: string;
  label: string;
  chip: string;
  title: string;
  items: string;
  note: string;
  price: number;
  was: number;
  img: string;
  itemIds: string[];
};

export const OFFERS: Offer[] = [
  {
    id: "offer-royal-burgundy",
    label: "06 · Weekend Hearth Special",
    chip: "Up to save 30%",
    title: "The Royal Burgundy Feast Box",
    items: "2 Signature Wood-Fired Pies · Truffle Garlic Knots · 2 Sicilian Lemonades",
    note: "Includes FREE doorstep delivery & extra chilli honey drizzle",
    price: 899,
    was: 1255,
    img: IMG.periPeri,
    itemIds: ["margherita-superiore", "truffle-cremini-melt", "truffle-garlic-knots", "sicilian-blood-lemonade", "sicilian-blood-lemonade"],
  },
  {
    id: "offer-midnight-oven",
    label: "06 · Midnight Oven Drop",
    chip: "Save ₹220 tonight",
    title: "Double Cheese Burst & Cooler Combo",
    items: "Fiery Peri-Peri Paneer · Espresso Tiramisu Cup · Sparkling Blood Orange Cooler",
    note: "Baked fresh up to 23:30 · Sealed hot in craft box",
    price: 629,
    was: 849,
    img: IMG.wood,
    itemIds: ["fiery-peri-peri-paneer", "espresso-tiramisu-cup", "sicilian-blood-lemonade"],
  },
  {
    id: "offer-garden-trio",
    label: "06 · Sunday Garden Table",
    chip: "Save ₹311",
    title: "Artisan Garden Trio Spread",
    items: "Truffle Cremini Melt · Verde Pesto Genovese · Wood-Fired Rosemary Focaccia",
    note: "48-hour sourdough bases · 100% Vegetarian kitchen",
    price: 849,
    was: 1160,
    img: IMG.burrata,
    itemIds: ["truffle-cremini-melt", "verde-pesto-genovese", "wood-fired-focaccia"],
  },
];

export const PILLARS = [
  { n: "01", title: "48h Sourdough", desc: "Wild-fermented cold-proofed dough at 68% hydration for a feather-light crumb.", img: IMG.slice },
  { n: "02", title: "878°F Brick Hearth", desc: "Oak-fired brick deck that blisters a leopard-spotted cornicione in 90 seconds.", img: IMG.wood },
  { n: "03", title: "Hand-Stretched Crust", desc: "Zero mechanical rollers—pressed gently by fingertip to trap airy cornicione.", img: IMG.periPeri },
  { n: "04", title: "San Marzano Crush", desc: "DOP San Marzano tomatoes hand-crushed with sea salt and basil, never cooked twice.", img: IMG.margherita },
  { n: "05", title: "Fior di Latte", desc: "Freshly hand-pulled porcelain mozzarella that melts into silky golden pools.", img: IMG.pesto },
  { n: "06", title: "Charred Veggies", desc: "Farm vegetables flame-kissed on the hearth floor for deep smoky sweetness.", img: IMG.farmhouse },
  { n: "07", title: "Herb & Truffle Oil", desc: "Cold-pressed olive oil steeped with wild herbs and black truffle shavings.", img: IMG.bianca },
  { n: "08", title: "Midnight Box Seal", desc: "Insulated vented craft box sealed warm for crisp arrival at your doorstep.", img: IMG.periPeri },
];

export const MOODS = [
  {
    id: "garden",
    day: "Wednesdays",
    title: "Garden Wednesdays",
    desc: "Herb-forward pies, wild mushrooms & market greens.",
    img: IMG.pesto,
    spotlight: "Wednesday Garden Spotlight · Herb Table",
    rec: "Recommended Pie: Verde Pesto Genovese",
    sub: "Pair with Wood-Fired Rosemary Focaccia",
    filter: "artisan",
  },
  {
    id: "late",
    day: "After 21:00",
    title: "Late Night Craving",
    desc: "Double cheese burst crusts baked hot right up until 23:30.",
    img: IMG.arugula,
    spotlight: "After Hours Spotlight · Late Night Craving",
    rec: "Recommended Pie: Quattro Formaggi Bianca",
    sub: "Add Espresso Tiramisu Cup for the sweet finish",
    filter: "cheese",
  },
  {
    id: "family",
    day: "Friday Nights",
    title: "Family Feast",
    desc: "Generous table boxes stacked with classic crowd-pleasers & savings.",
    img: IMG.pesto,
    spotlight: "Friday Nights Spotlight · Family Feast",
    rec: "Recommended Box: Hearth Duo Feast Box + Garden Trio",
    sub: "Unlocks FREE Delivery on orders ₹500+",
    filter: "signature",
  },
  {
    id: "spice",
    day: "Saturday Heat",
    title: "Fiery Spice Night",
    desc: "Calabrian chillies, pickled jalapeños & smoky chipotle paneer.",
    img: IMG.board,
    spotlight: "Saturday Heat Spotlight · Fiery Spice Night",
    rec: "Recommended Pie: Smoky Chipotle BBQ Fiesta",
    sub: "Cool down with Sicilian Blood-Orange Lemonade",
    filter: "spicy",
  },
  {
    id: "sourdough",
    day: "Sundays",
    title: "Sourdough Sundays",
    desc: "100% pure veg 48-hour fermented Neapolitan heritage crusts.",
    img: IMG.periPeri,
    spotlight: "Sunday Spotlight · Sourdough Sundays",
    rec: "Recommended Pie: Margherita Superiore",
    sub: "Slow Sunday bake on our 878°F brick deck",
    filter: "signature",
  },
];

export const MENU_CHAPTERS = [
  {
    id: "signature",
    tab: "Signature Classics",
    chapter: "Chapter I",
    heading: "Signature Wood-Fired Classics",
    text: "Slow-fermented 48-hour dough charred on volcanic deck stone at 878°F and topped immediately with cold-milled San Marzano tomatoes.",
    img: IMG.periPeri,
    items: ["margherita-superiore", "truffle-cremini-melt", "fiery-peri-peri-paneer"],
  },
  {
    id: "artisan",
    tab: "Artisan Veg",
    chapter: "Chapter II",
    heading: "Artisan Garden & Herb Creations",
    text: "Seasonal market greens, stoneground wheat crusts, Ligurian pine-nut pesto, and roasted cremini mushrooms layered in our vegetarian kitchen.",
    img: IMG.margherita,
    items: ["verde-pesto-genovese", "rustic-farmhouse-garden", "smoky-chipotle-bbq-fiesta", "burrata-heirloom"],
  },
  {
    id: "spicy",
    tab: "Fiery & Spicy",
    chapter: "Chapter III",
    heading: "Fire, Chilli & Smoke",
    text: "Calabrian chilli oils, chipotle-smoked sauces and pickled jalapeños for those who like their crust with a kick.",
    img: IMG.wood,
    items: ["fiery-peri-peri-paneer", "smoky-chipotle-bbq-fiesta", "calabrian-diavola-veg"],
  },
  {
    id: "sides",
    tab: "Sides & Dips",
    chapter: "Chapter IV",
    heading: "Hearth Knots, Focaccia & Craft Dips",
    text: "Small-batch sourdough sides pulled straight from our oak deck to soak up every last drop of herb oil and marinara.",
    img: IMG.slice,
    items: ["truffle-garlic-knots", "wood-fired-focaccia", "pesto-mozzarella-bombs", "calabrian-chilli-honey-dip"],
  },
  {
    id: "desserts",
    tab: "Desserts & Drinks",
    chapter: "Chapter V",
    heading: "Sweet Endings & Sparkling Coolers",
    text: "Eggless mascarpone tiramisu and hand-squeezed Sicilian citrus coolers to close the meal like an Italian evening.",
    img: IMG.tiramisu,
    items: ["espresso-tiramisu-cup", "sicilian-blood-lemonade"],
  },
];

// ---- Custom builder ----
export type BuilderOption = { id: string; name: string; desc: string; price: number; color?: string };

export const BUILDER_BASE_PRICE = 199;

export const BASES: BuilderOption[] = [
  { id: "classic", name: "Classic Hand-Tossed", desc: "Traditional slow-fermented Neapolitan dough with a pillowy, airy crust.", price: 0, color: "#e8b46a" },
  { id: "thin", name: "Italian Thin Crust", desc: "Crisp and delicate Roman-style thin crust that lets the toppings shine.", price: 20, color: "#dfa760" },
  { id: "burst", name: "Double Cheese Burst", desc: "Decadent crust loaded and stuffed with molten aged cheddar and mozzarella.", price: 80, color: "#f0c070" },
  { id: "wheat", name: "Rustic Whole Wheat", desc: "Wholesome stoneground wheat base with a nutty flavor and rich fiber.", price: 30, color: "#b9824a" },
  { id: "cauli", name: "Gluten-Free Cauliflower Crust", desc: "Light, naturally gluten-free cauliflower crust baked to golden perfection.", price: 60, color: "#e9cf9a" },
];

export const SAUCES: BuilderOption[] = [
  { id: "marinara", name: "Zesty San Marzano Marinara", desc: "Imported San Marzano tomatoes simmered with fresh garlic, oregano, and basil.", price: 0, color: "#c8341f" },
  { id: "alfredo", name: "Creamy Garlic Alfredo", desc: "Velvety cream sauce infused with roasted garlic cloves and parmesan.", price: 30, color: "#f3e6c4" },
  { id: "bbq", name: "Smoky Chipotle BBQ", desc: "Tangy barbecue sauce with hickory smoke and subtle chipotle pepper warmth.", price: 30, color: "#7a2a12" },
  { id: "pesto", name: "Ligurian Basil Pesto", desc: "Fragrant sweet basil, toasted pine nuts, extra virgin olive oil, and pecorino.", price: 40, color: "#5f8f2c" },
  { id: "peri", name: "Fiery Calabrian Peri-Peri", desc: "Spicy chili fusion sauce offering a bold kick and bright citrus undertones.", price: 25, color: "#e0521c" },
];

export const CHEESES: BuilderOption[] = [
  { id: "mozz", name: "Whole Milk Mozzarella", desc: "Classic creamy, stretchy mozzarella that caramelizes with a signature golden blister.", price: 40, color: "#fbf1d6" },
  { id: "cheddar", name: "Sharp Cheddar Blend", desc: "Aged Wisconsin white and yellow cheddar for a punchy, savory depth.", price: 50, color: "#f2b13f" },
  { id: "bocconcini", name: "Fresh Bocconcini", desc: "Hand-pulled soft porcelain balls of fresh mozzarella offering delicate milky sweetness.", price: 55, color: "#fffaf0" },
  { id: "cashew", name: "Artisan Vegan Cashew Cheese", desc: "Cultured cashew nut cheese with a smooth melt, 100% dairy-free and plant-based.", price: 60, color: "#f3e7cf" },
];

export const VEGGIES: BuilderOption[] = [
  { id: "peppers", name: "Roasted Bell Peppers", desc: "", price: 25, color: "#d8312a" },
  { id: "onions", name: "Caramelized Red Onions", desc: "", price: 20, color: "#8e2c5c" },
  { id: "mushrooms", name: "Cremini Wild Mushrooms", desc: "", price: 35, color: "#8b6a4f" },
  { id: "olives", name: "Kalamata Black Olives", desc: "", price: 30, color: "#2b1b24" },
  { id: "jalapenos", name: "Pickled Jalapeños", desc: "", price: 25, color: "#4f9b2f" },
  { id: "corn", name: "Sweet Golden Corn", desc: "", price: 20, color: "#f5c518" },
  { id: "spinach", name: "Fresh Baby Spinach", desc: "", price: 25, color: "#2f7d32" },
  { id: "paneer", name: "Marinated Herbed Paneer", desc: "", price: 45, color: "#fff4dc" },
];

export const DEFAULT_VEGGIES = ["peppers", "onions"];

export function builderPrice(base: string, sauce: string, cheese: string, veggies: string[]) {
  const b = BASES.find((x) => x.id === base)?.price ?? 0;
  const s = SAUCES.find((x) => x.id === sauce)?.price ?? 0;
  const c = CHEESES.find((x) => x.id === cheese)?.price ?? 0;
  const v = veggies.reduce((sum, id) => sum + (VEGGIES.find((x) => x.id === id)?.price ?? 0), 0);
  return BUILDER_BASE_PRICE + b + s + c + v;
}

// ---- Pricing rules (shared by client preview + server verification) ----
export const GST_RATE = 0.05;
export const FREE_DELIVERY_THRESHOLD = 500;
export const DELIVERY_FEE = 40;
export const PROMO_CODE = "OASIS20";
export const PROMO_RATE = 0.2;

export const KITCHEN = {
  name: "Oasis Pizza — Attur Kitchen",
  short: "VOC Nagar",
  address: "92/206, VOC Nagar, Attur, Salem – 636102",
  phone: "+91 88674 88455",
  email: "orders@oasispizza.com",
  hours: "Mon–Sun: 11:00 AM – 11:30 PM",
};

export const inr = (n: number) =>
  "₹" + (Number.isInteger(n) ? n.toLocaleString("en-IN") : n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
