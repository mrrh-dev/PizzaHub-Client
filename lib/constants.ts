export const CATEGORIES = [
  {
    name: "Classic Pizzas",
    blurb: "Margherita, pepperoni and the timeless few",
    emoji: "🍕",
    image: "/images/categories/classic-pizzas.jpg",
  },
  {
    name: "Vegetarian Pizzas",
    blurb: "Garden-fresh toppings, no meat",
    emoji: "🥬",
    image: "/images/categories/vegetarian-pizzas.jpg",
  },
  {
    name: "Meat Lovers",
    blurb: "Loaded with sausage, bacon and more",
    emoji: "🥓",
    image: "/images/categories/meat-lovers.jpg",
  },
  {
    name: "Specialty / Gourmet Pizzas",
    blurb: "Chef-made combinations worth trying",
    emoji: "🧀",
    image: "/images/categories/specialty-gourmet.jpg",
  },
  {
    name: "Sides & Appetizers",
    blurb: "Garlic knots, wings and salads",
    emoji: "🥖",
    image: "/images/categories/sides-appetizers.jpg",
  },
  {
    name: "Beverages & Desserts",
    blurb: "Cold drinks and sweet finishes",
    emoji: "🥤",
    image: "/images/categories/beverages-desserts.jpg",
  },
] as const

export const CATEGORY_NAMES = CATEGORIES.map((c) => c.name)

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"

export const PREMIUM_PRICE = 9
export const FREE_ITEM_LIMIT = 3
