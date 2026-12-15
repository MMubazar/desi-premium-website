// Fallback catalogue ported from the original Oasis Pizza storefront.

export type Ingredient = {
  _id: string;
  name: string;
  category: string;
  availableQuantity: number;
  unit: string;
  lowStockThreshold: number;
  priceModifier: number;
  isAvailable: boolean;
  description: string;
  isVegetarian: boolean;
  stockStatus: string;
};
export type IngredientRef = { _id: string; name: string; priceModifier: number };
export type Pizza = {
  _id: string;
  name: string;
  description: string;
  imageUrl: string;
  basePrice: number;
  defaultBase: IngredientRef;
  defaultSauce: IngredientRef;
  defaultCheese: IngredientRef;
  defaultVeggies: IngredientRef[];
  isVegetarian: boolean;
  isAvailable: boolean;
  tags: string[];
};

export const BUILDER_BASE_PRICE = 199;

export const BASES: Ingredient[] = [
    {
      _id: "fb-base-classic",
      name: "Classic Hand-Tossed",
      category: "base",
      availableQuantity: 50,
      unit: "pieces",
      lowStockThreshold: 15,
      priceModifier: 0,
      isAvailable: true,
      description:
        "Traditional slow-fermented Neapolitan dough with a pillowy, airy crust.",
      isVegetarian: true,
      stockStatus: "IN_STOCK",
    },
    {
      _id: "fb-base-thin",
      name: "Italian Thin Crust",
      category: "base",
      availableQuantity: 45,
      unit: "pieces",
      lowStockThreshold: 15,
      priceModifier: 20,
      isAvailable: true,
      description:
        "Crisp and delicate Roman-style thin crust that lets the toppings shine.",
      isVegetarian: true,
      stockStatus: "IN_STOCK",
    },
    {
      _id: "fb-base-burst",
      name: "Double Cheese Burst",
      category: "base",
      availableQuantity: 30,
      unit: "pieces",
      lowStockThreshold: 10,
      priceModifier: 80,
      isAvailable: true,
      description:
        "Decadent crust loaded and stuffed with molten aged cheddar and mozzarella.",
      isVegetarian: true,
      stockStatus: "IN_STOCK",
    },
    {
      _id: "fb-base-wheat",
      name: "Rustic Whole Wheat",
      category: "base",
      availableQuantity: 40,
      unit: "pieces",
      lowStockThreshold: 12,
      priceModifier: 30,
      isAvailable: true,
      description:
        "Wholesome stoneground wheat base with a nutty flavor and rich fiber.",
      isVegetarian: true,
      stockStatus: "IN_STOCK",
    },
    {
      _id: "fb-base-cauliflower",
      name: "Gluten-Free Cauliflower Crust",
      category: "base",
      availableQuantity: 25,
      unit: "pieces",
      lowStockThreshold: 8,
      priceModifier: 60,
      isAvailable: true,
      description:
        "Light, naturally gluten-free cauliflower crust baked to golden perfection.",
      isVegetarian: true,
      stockStatus: "IN_STOCK",
    },
  ];

export const SAUCES: Ingredient[] = [
    {
      _id: "fb-sauce-marinara",
      name: "Zesty San Marzano Marinara",
      category: "sauce",
      availableQuantity: 60,
      unit: "ml",
      lowStockThreshold: 15,
      priceModifier: 0,
      isAvailable: true,
      description:
        "Imported San Marzano tomatoes simmered with fresh garlic, oregano, and basil.",
      isVegetarian: true,
      stockStatus: "IN_STOCK",
    },
    {
      _id: "fb-sauce-alfredo",
      name: "Creamy Garlic Alfredo",
      category: "sauce",
      availableQuantity: 45,
      unit: "ml",
      lowStockThreshold: 15,
      priceModifier: 30,
      isAvailable: true,
      description:
        "Velvety cream sauce infused with roasted garlic cloves and parmesan.",
      isVegetarian: true,
      stockStatus: "IN_STOCK",
    },
    {
      _id: "fb-sauce-bbq",
      name: "Smoky Chipotle BBQ",
      category: "sauce",
      availableQuantity: 40,
      unit: "ml",
      lowStockThreshold: 12,
      priceModifier: 30,
      isAvailable: true,
      description:
        "Tangy barbecue sauce with hickory smoke and subtle chipotle pepper warmth.",
      isVegetarian: true,
      stockStatus: "IN_STOCK",
    },
    {
      _id: "fb-sauce-pesto",
      name: "Ligurian Basil Pesto",
      category: "sauce",
      availableQuantity: 35,
      unit: "ml",
      lowStockThreshold: 10,
      priceModifier: 40,
      isAvailable: true,
      description:
        "Fragrant sweet basil, toasted pine nuts, extra virgin olive oil, and pecorino.",
      isVegetarian: true,
      stockStatus: "IN_STOCK",
    },
    {
      _id: "fb-sauce-periperi",
      name: "Fiery Calabrian Peri-Peri",
      category: "sauce",
      availableQuantity: 50,
      unit: "ml",
      lowStockThreshold: 15,
      priceModifier: 25,
      isAvailable: true,
      description:
        "Spicy chili fusion sauce offering a bold kick and bright citrus undertones.",
      isVegetarian: true,
      stockStatus: "IN_STOCK",
    },
  ];

export const CHEESES: Ingredient[] = [
    {
      _id: "fb-cheese-mozzarella",
      name: "Whole Milk Mozzarella",
      category: "cheese",
      availableQuantity: 70,
      unit: "grams",
      lowStockThreshold: 20,
      priceModifier: 40,
      isAvailable: true,
      description:
        "Classic creamy stretchy mozzarella that caramelizes with signature golden blister spots.",
      isVegetarian: true,
      stockStatus: "IN_STOCK",
    },
    {
      _id: "fb-cheese-cheddar",
      name: "Sharp Cheddar Blend",
      category: "cheese",
      availableQuantity: 45,
      unit: "grams",
      lowStockThreshold: 15,
      priceModifier: 50,
      isAvailable: true,
      description:
        "Aged Wisconsin white and yellow cheddar for a punchy, savory depth.",
      isVegetarian: true,
      stockStatus: "IN_STOCK",
    },
    {
      _id: "fb-cheese-bocconcini",
      name: "Fresh Bocconcini",
      category: "cheese",
      availableQuantity: 30,
      unit: "grams",
      lowStockThreshold: 10,
      priceModifier: 65,
      isAvailable: true,
      description:
        "Hand-pulled soft porcelain balls of fresh mozzarella offering delicate milky sweetness.",
      isVegetarian: true,
      stockStatus: "IN_STOCK",
    },
    {
      _id: "fb-cheese-vegan",
      name: "Artisan Vegan Cashew Cheese",
      category: "cheese",
      availableQuantity: 25,
      unit: "grams",
      lowStockThreshold: 8,
      priceModifier: 60,
      isAvailable: true,
      description:
        "Cultured cashew nut cheese with a smooth melt, 100% dairy-free and plant-based.",
      isVegetarian: true,
      stockStatus: "IN_STOCK",
    },
  ];

export const VEGGIES: Ingredient[] = [
    {
      _id: "fb-veggie-peppers",
      name: "Roasted Bell Peppers",
      category: "veggie",
      availableQuantity: 55,
      unit: "grams",
      lowStockThreshold: 15,
      priceModifier: 25,
      isAvailable: true,
      description: "Flame-roasted tricolor bell peppers with crisp sweetness.",
      isVegetarian: true,
      stockStatus: "IN_STOCK",
    },
    {
      _id: "fb-veggie-onions",
      name: "Caramelized Red Onions",
      category: "veggie",
      availableQuantity: 60,
      unit: "grams",
      lowStockThreshold: 15,
      priceModifier: 20,
      isAvailable: true,
      description: "Slow-cooked Spanish onions with balsamic glaze.",
      isVegetarian: true,
      stockStatus: "IN_STOCK",
    },
    {
      _id: "fb-veggie-mushrooms",
      name: "Cremini Wild Mushrooms",
      category: "veggie",
      availableQuantity: 40,
      unit: "grams",
      lowStockThreshold: 12,
      priceModifier: 35,
      isAvailable: true,
      description: "Earthy baby bella mushrooms sautéed in herb olive oil.",
      isVegetarian: true,
      stockStatus: "IN_STOCK",
    },
    {
      _id: "fb-veggie-olives",
      name: "Kalamata Black Olives",
      category: "veggie",
      availableQuantity: 45,
      unit: "grams",
      lowStockThreshold: 12,
      priceModifier: 30,
      isAvailable: true,
      description: "Sun-ripened Greek black olives sliced to perfection.",
      isVegetarian: true,
      stockStatus: "IN_STOCK",
    },
    {
      _id: "fb-veggie-jalapenos",
      name: "Pickled Jalapeños",
      category: "veggie",
      availableQuantity: 50,
      unit: "grams",
      lowStockThreshold: 15,
      priceModifier: 25,
      isAvailable: true,
      description: "Spicy pepper rings with a tangy pickle crunch.",
      isVegetarian: true,
      stockStatus: "IN_STOCK",
    },
    {
      _id: "fb-veggie-corn",
      name: "Sweet Golden Corn",
      category: "veggie",
      availableQuantity: 50,
      unit: "grams",
      lowStockThreshold: 15,
      priceModifier: 20,
      isAvailable: true,
      description: "Plump and juicy sweet corn kernels.",
      isVegetarian: true,
      stockStatus: "IN_STOCK",
    },
    {
      _id: "fb-veggie-spinach",
      name: "Fresh Baby Spinach",
      category: "veggie",
      availableQuantity: 40,
      unit: "grams",
      lowStockThreshold: 12,
      priceModifier: 25,
      isAvailable: true,
      description: "Tender baby spinach leaves wilted on the hot oven stone.",
      isVegetarian: true,
      stockStatus: "IN_STOCK",
    },
    {
      _id: "fb-veggie-paneer",
      name: "Marinated Herbed Paneer",
      category: "veggie",
      availableQuantity: 35,
      unit: "grams",
      lowStockThreshold: 10,
      priceModifier: 45,
      isAvailable: true,
      description: "Soft cottage cheese cubes marinated in aromatic spices.",
      isVegetarian: true,
      stockStatus: "IN_STOCK",
    },
  ];

export const ref = (t: { _id: string; name: string; priceModifier: number }): IngredientRef => ({ _id: t._id, name: t.name, priceModifier: t.priceModifier });

export const FALLBACK_PIZZAS: Pizza[] = [
    {
      _id: "fb-pizza-margherita",
      name: "Margherita Superiore",
      description:
        "Wood-fired sourdough crust topped with sweet San Marzano marinara, fresh Bocconcini mozzarella, aromatic basil, and sun-dried tomatoes.",
      imageUrl:
        "https://images.unsplash.com/photo-1604382355076-af4b0eb60143?auto=format&fit=crop&w=800&q=80",
      basePrice: 349,
      defaultBase: ref(BASES[0]),
      defaultSauce: ref(SAUCES[0]),
      defaultCheese: ref(CHEESES[2]),
      defaultVeggies: [
        {
          _id: "fb-veggie-spinach",
          name: "Fresh Baby Spinach",
          priceModifier: 25,
        },
      ],
      isVegetarian: true,
      isAvailable: true,
      tags: ["Chef Special", "Italian Classic", "Vegetarian", "4.9 ★"],
    },
    {
      _id: "fb-pizza-truffle",
      name: "Truffle Cremini Melt",
      description:
        "Crisp Roman thin crust brushed with creamy garlic alfredo, layered with whole milk mozzarella, sautéed cremini wild mushrooms, baby spinach, and sweet onions.",
      imageUrl:
        "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80",
      basePrice: 429,
      defaultBase: ref(BASES[1]),
      defaultSauce: ref(SAUCES[1]),
      defaultCheese: ref(CHEESES[0]),
      defaultVeggies: [ref(VEGGIES[2]), ref(VEGGIES[6]), ref(VEGGIES[1])],
      isVegetarian: true,
      isAvailable: true,
      tags: ["Gourmet White", "Vegetarian", "Bestseller", "4.9 ★"],
    },
    {
      _id: "fb-pizza-periperi",
      name: "Fiery Peri-Peri Paneer",
      description:
        "Molten cheese burst crust topped with spicy Calabrian peri-peri sauce, sharp cheddar blend, spiced paneer cubes, fire-roasted peppers, and crunchy jalapenos.",
      imageUrl:
        "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=80",
      basePrice: 479,
      defaultBase: ref(BASES[2]),
      defaultSauce: ref(SAUCES[4]),
      defaultCheese: ref(CHEESES[1]),
      defaultVeggies: [ref(VEGGIES[7]), ref(VEGGIES[0]), ref(VEGGIES[4])],
      isVegetarian: true,
      isAvailable: true,
      tags: ["Spicy", "Cheese Burst", "Fusion", "4.8 ★"],
    },
    {
      _id: "fb-pizza-pesto",
      name: "Verde Pesto Genovese",
      description:
        "Hearty stoneground whole wheat crust layered with fragrant Ligurian basil pesto, melted mozzarella, bell peppers, Kalamata olives, and tender baby spinach.",
      imageUrl:
        "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=800&q=80",
      basePrice: 399,
      defaultBase: ref(BASES[3]),
      defaultSauce: ref(SAUCES[3]),
      defaultCheese: ref(CHEESES[0]),
      defaultVeggies: [ref(VEGGIES[0]), ref(VEGGIES[3]), ref(VEGGIES[6])],
      isVegetarian: true,
      isAvailable: true,
      tags: ["Healthy Choice", "Herbaceous", "Vegetarian", "4.9 ★"],
    },
    {
      _id: "fb-pizza-farmhouse",
      name: "Rustic Farmhouse Garden",
      description:
        "Hand-tossed classic crust featuring San Marzano marinara, mozzarella, crisp golden corn, cremini mushrooms, bell peppers, and caramelized onions.",
      imageUrl:
        "https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?auto=format&fit=crop&w=800&q=80",
      basePrice: 379,
      defaultBase: ref(BASES[0]),
      defaultSauce: ref(SAUCES[0]),
      defaultCheese: ref(CHEESES[0]),
      defaultVeggies: [ref(VEGGIES[5]), ref(VEGGIES[2]), ref(VEGGIES[0]), ref(VEGGIES[1])],
      isVegetarian: true,
      isAvailable: true,
      tags: ["Garden Fresh", "Family Favorite", "4.8 ★"],
    },
    {
      _id: "fb-pizza-bbq",
      name: "Smoky Chipotle BBQ Fiesta",
      description:
        "Classic crust smothered with bold smoky chipotle BBQ sauce, sharp cheddar, marinated herbed paneer, pickled jalapenos, and caramelized red onions.",
      imageUrl:
        "https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?auto=format&fit=crop&w=800&q=80",
      basePrice: 449,
      defaultBase: ref(BASES[0]),
      defaultSauce: ref(SAUCES[2]),
      defaultCheese: ref(CHEESES[1]),
      defaultVeggies: [ref(VEGGIES[7]), ref(VEGGIES[4]), ref(VEGGIES[1])],
      isVegetarian: true,
      isAvailable: true,
      tags: ["Smoky BBQ", "Spicy", "4.9 ★"],
    },
  ];
