export const CATEGORIES = [
  {
    name: "Classic Pizzas",
    blurb: "Margherita, pepperoni and the timeless few",
    emoji: "🍕",
  },
  {
    name: "Vegetarian Pizzas",
    blurb: "Garden-fresh toppings, no meat",
    emoji: "🥬",
  },
  {
    name: "Meat Lovers",
    blurb: "Loaded with sausage, bacon and more",
    emoji: "🥓",
  },
  {
    name: "Specialty / Gourmet Pizzas",
    blurb: "Chef-made combinations worth trying",
    emoji: "🧀",
  },
  {
    name: "Sides & Appetizers",
    blurb: "Garlic knots, wings and salads",
    emoji: "🥖",
  },
  {
    name: "Beverages & Desserts",
    blurb: "Cold drinks and sweet finishes",
    emoji: "🥤",
  },
] as const

export const CATEGORY_NAMES = CATEGORIES.map((c) => c.name)

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"

export const PREMIUM_PRICE = 9
export const FREE_ITEM_LIMIT = 3
