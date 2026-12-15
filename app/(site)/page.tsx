import Link from "next/link"
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  ClipboardList,
  Search,
  ShieldCheck,
  Store,
  Truck,
} from "lucide-react"
import { CATEGORIES } from "@/lib/constants"
import { publicGet } from "@/lib/public-api"
//import type { MenuItem } from "@/lib/types" */
import { Button } from "@/components/ui/button"
import { Hero } from "@/components/home/hero"
import { Eyebrow } from "@/components/home/eyebrow"
import { Reveal } from "@/components/home/reveal"
//import { ItemCard } from "@/components/menu/item-card"

export const revalidate = 60

async function load() {
  const next = { next: { revalidate: 60 } }
  const [featured, stats] = await Promise.all([
    publicGet<MenuItem[]>("/api/menu/featured", next).catch(
      () => [] as MenuItem[]
    ),
    publicGet<{ restaurants: number; items: number }>("/api/stats", next).catch(
      () => ({ restaurants: 0, items: 0 })
    ),
  ])
  return { featured, stats }
}

const WHY = [
  {
    icon: Store,
    title: "Local shops, one place",
    text: "Every restaurant is a real vendor with its own profile and menu.",
  },
  {
    icon: ShieldCheck,
    title: "Reviewed before it is listed",
    text: "Admins approve each menu item, so what you see is what is served.",
  },
  {
    icon: CalendarCheck,
    title: "You pick the day",
    text: "Choose a delivery date and leave instructions for the kitchen.",
  },
  {
    icon: ClipboardList,
    title: "Follow every order",
    text: "See when your order is accepted, and cancel while it is pending.",
  },
]

const STEPS = [
  {
    icon: Search,
    title: "Find a pizza",
    text: "Search by name, filter by category or area, and sort by price.",
  },
  {
    icon: Truck,
    title: "Place your order",
    text: "Pick a delivery date, add your address and any special instructions.",
  },
  {
    icon: BadgeCheck,
    title: "Track it",
    text: "The restaurant accepts or rejects it, and your dashboard shows the result.",
  },
]

export default async function HomePage() {
  const { featured, stats } = await load()

  return (
    <>
      <Hero stats={stats} />

      <section className="container-page pt-16" aria-labelledby="featured">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Eyebrow>Popular Dishes</Eyebrow>
            <h2 id="featured" className="section-title">
              Featured menu items
            </h2>
            <p className="mt-2 text-muted-foreground">
              Fresh from approved restaurants, Premium kitchens first.
            </p>
          </div>
          <Button
            asChild
            variant="gold"
            className="dark:border dark:border-foreground/25 dark:bg-transparent dark:text-foreground dark:hover:bg-foreground/5"
          >
            <Link href="/menu">
              View full menu
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </Reveal>
        {featured.length ? (
          <Reveal className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((item) => (
              <ItemCard key={item._id} item={item} />
            ))}
          </Reveal>
        ) : (
          <div className="mt-8 rounded-2xl border border-dashed border-border p-12 text-center text-muted-foreground">
            No menu items are published yet. Check back soon.
          </div>
        )}
      </section>

      <section className="container-page pt-20" aria-labelledby="categories">
        <Reveal>
          <Eyebrow>Popular Category</Eyebrow>
          <h2 id="categories" className="section-title">
            Pizza categories
          </h2>
          <p className="mt-2 text-muted-foreground">
            Start with what you are in the mood for.
          </p>
        </Reveal>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((c) => (
            <Link
              key={c.name}
              href={`/menu?category=${encodeURIComponent(c.name)}`}
              className="hot-card group flex items-center gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm transition-colors dark:hover:border-primary"
            >
              <span className="hot-icon grid size-14 shrink-0 place-items-center rounded-xl bg-muted text-3xl">
                {c.emoji}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-lg">{c.name}</span>
                <span className="hot-muted block text-sm text-muted-foreground">
                  {c.blurb}
                </span>
              </span>
              <ArrowRight className="hot-accent size-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
            </Link>
          ))}
        </div>
      </section>

      <section className="container-page pt-20" aria-labelledby="why">
        <Reveal>
          <Eyebrow>Our Promise</Eyebrow>
          <h2 id="why" className="section-title">
            Why choose PizzaHub?
          </h2>
        </Reveal>
        <Reveal className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {WHY.map(({ icon: Icon, title, text }) => (
            <div key={title}>
              <Icon className="size-7 text-primary" />
              <h3 className="mt-4 font-display text-xl">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {text}
              </p>
            </div>
          ))}
        </Reveal>
      </section>

      <section
        id="how-it-works"
        className="container-page scroll-mt-24 pt-20"
        aria-labelledby="how"
      >
        <Reveal>
          <Eyebrow>Simple Steps</Eyebrow>
          <h2 id="how" className="section-title">
            How PizzaHub works
          </h2>
        </Reveal>
        <Reveal className="mt-8 grid gap-4 md:grid-cols-3">
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <div
              key={title}
              className="rounded-2xl border border-border bg-card p-6 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                  {i + 1}
                </span>
                <Icon className="size-5 text-muted-foreground" />
              </div>
              <h3 className="mt-4 font-display text-xl">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {text}
              </p>
            </div>
          ))}
        </Reveal>
      </section>
    </>
  )
}
