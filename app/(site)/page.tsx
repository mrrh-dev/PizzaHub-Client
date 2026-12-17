import Image from "next/image"
import Link from "next/link"
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  ClipboardList,
  Search,
  ShieldCheck,
  Star,
  Store,
  Truck,
} from "lucide-react"
import { CATEGORIES } from "@/lib/constants"
import { publicGet } from "@/lib/public-api"
import type { MenuItem } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Hero } from "@/components/home/hero"
import { Eyebrow } from "@/components/home/eyebrow"
import { PizzaVideoShowcase } from "@/components/home/pizza-video-showcase"
import { Reveal } from "@/components/home/reveal"
import { ItemCard } from "@/components/menu/item-card"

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
              Fresh pizzas from approved restaurants, Premium kitchens first.
            </p>
          </div>
          <Button
            asChild
            variant="gold"
            className="bg-[#c8281e] text-white hover:bg-[#c8281e]/90 dark:border dark:border-foreground/25 dark:bg-transparent dark:text-foreground dark:hover:bg-foreground/5"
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
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((c, i) => (
            <Link
              key={c.name}
              href={`/menu?category=${encodeURIComponent(c.name)}`}
              className="group relative aspect-[4/3] overflow-hidden rounded-3xl border border-border/70 bg-[#1a0f0b] shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Image
                src={c.image}
                alt={c.name}
                fill
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              {/* Dark gradient keeps the white copy readable on every photo */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/5 transition-colors duration-300 group-hover:from-black/95 group-hover:via-black/45" />
              <span className="absolute top-4 right-5 text-[11px] font-semibold tracking-[0.2em] text-white/70">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-6">
                <div className="min-w-0">
                  <h3 className="font-display text-2xl leading-tight text-white">
                    {c.name}
                  </h3>
                  <p className="mt-1.5 text-sm leading-snug text-white/75">
                    {c.blurb}
                  </p>
                </div>
                <span className="grid size-10 shrink-0 place-items-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-sm transition-colors duration-300 group-hover:border-primary group-hover:bg-primary">
                  <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="container-page pt-20" aria-labelledby="why">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14 xl:gap-20">
          <Reveal className="relative">
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-[#3a2016]/60 bg-[#140b08] shadow-2xl">
              <PizzaVideoShowcase />
              {/* Soft vignette keeps the floating card readable over any clip */}
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(0,0,0,0.5)_100%)]" />
              <div className="pointer-events-none absolute right-4 bottom-4 rounded-2xl border border-white/10 bg-card/95 px-4 py-3 text-left shadow-xl backdrop-blur transition-colors sm:right-6 sm:bottom-6">
                <p className="flex items-center gap-1.5 font-display text-2xl leading-none">
                  <Star className="size-4 fill-gold text-gold" />
                  Fresh
                </p>
                <p className="mt-1 text-[11px] leading-tight text-muted-foreground">
                  made to order by
                  <br />
                  local kitchens
                </p>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <Eyebrow>Our Promise</Eyebrow>
            <h2 id="why" className="section-title">
              Why choose
              <span className="block text-primary italic">PizzaHub?</span>
            </h2>
            <p className="mt-4 max-w-xl leading-relaxed text-muted-foreground">
              We bring the neighborhood&apos;s best kitchens a little closer to
              your door. Every order supports a real local shop and the people
              behind it.
            </p>
            <div className="mt-7 grid gap-x-6 gap-y-6 sm:grid-cols-2">
              {WHY.map(({ icon: Icon, title, text }) => (
                <div key={title} className="flex gap-3.5">
                  <span className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary dark:bg-primary/15">
                    <Icon className="size-5" />
                  </span>
                  <div>
                    <h3 className="font-display text-lg leading-snug">
                      {title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                      {text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <Button asChild className="mt-8 h-11 gap-2 px-6">
              <Link href="/menu">
                Find your next favorite
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </Reveal>
        </div>
      </section>

      <section
        id="how-it-works"
        className="container-page scroll-mt-24 pt-24"
        aria-labelledby="how"
      >
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-[0.2em] text-primary uppercase">
            Simple Steps
          </p>
          <h2 id="how" className="section-title mt-2">
            How <span className="text-primary italic">PizzaHub</span> works
          </h2>
        </Reveal>
        <Reveal className="mt-14 grid gap-10 md:grid-cols-3 md:gap-12 lg:gap-16">
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <div key={title}>
              <div className="flex items-center justify-between">
                <Icon className="size-7 text-primary" />
                <span className="text-sm font-semibold tracking-wider text-muted-foreground/60">
                  {String(i + 1).padStart(2, "0")}
                </span>
              </div>
              <h3 className="mt-6 font-display text-2xl">{title}</h3>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">
                {text}
              </p>
            </div>
          ))}
        </Reveal>
      </section>

      <section
        aria-labelledby="cta"
        className="relative mt-24 -mb-24 overflow-hidden bg-[#c8281e] text-[#fff4e4] dark:bg-[#221914] dark:text-[#F8EFE4]"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,214,170,0.18),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(80,14,8,0.22),transparent_55%)] dark:bg-[radial-gradient(ellipse_at_top_right,rgba(245,158,11,0.16),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(0,0,0,0.4),transparent_55%)]"
        />
        <div className="container-page relative flex flex-col gap-8 py-14 lg:flex-row lg:items-center lg:justify-between lg:gap-12 lg:py-16">
          <Reveal className="max-w-xl">
            <p className="text-[11px] font-semibold tracking-[0.22em] text-[#ffe1c4] uppercase dark:text-[#F59E0B]">
              Good pizza is better together
            </p>
            <h2
              id="cta"
              className="mt-4 font-display text-4xl leading-[1.06] text-balance text-[#fff8ef] sm:text-5xl dark:text-[#F8EFE4]"
            >
              Bring your neighborhood to the table.
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#ffe7d6] dark:text-[#F8EFE4]/75">
              Order from a local kitchen or list your pizzeria with PizzaHub.
            </p>
          </Reveal>
          <Reveal
            delay={0.08}
            className="flex flex-wrap items-center gap-3 lg:shrink-0"
          >
            <Button
              asChild
              className="h-12 gap-2 rounded-xl bg-[#fff4e4] px-6 text-[#5a1b12] shadow-none hover:bg-white hover:text-[#5a1b12] dark:bg-[#F59E0B] dark:text-[#1c1410] dark:hover:bg-[#F59E0B]/90 dark:hover:text-[#1c1410]"
            >
              <Link href="/menu">
                I&apos;m hungry
                <ArrowRight className="size-4 transition-transform group-hover/button:translate-x-0.5" />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="h-12 rounded-xl border-[#fff4e4]/55 bg-transparent px-6 text-[#fff4e4] hover:bg-[#fff4e4]/10 hover:text-white dark:border-[#F59E0B]/45 dark:bg-transparent dark:text-[#F59E0B] dark:hover:bg-[#F59E0B]/10 dark:hover:text-[#F59E0B]"
            >
              <Link href="/sign-up?role=vendor">I&apos;m a pizzeria</Link>
            </Button>
          </Reveal>
        </div>
      </section>
    </>
  )
}
