"use client"

import Link from "next/link"
import { motion, useReducedMotion } from "motion/react"
import { ArrowRight, Play, Store, UtensilsCrossed } from "lucide-react"
import { Button } from "@/components/ui/button"
import { PizzaStage } from "./pizza-stage"

const item = {
  hidden: { opacity: 0, y: 22 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: "easeOut" as const },
  },
}

const NOISE =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")"

/*
 * One screen tall on desktop (navbar + hero + stats strip share 100svh), so nothing needs scrolling on a laptop.
 * Layout, top to bottom: [crimson/dark hero: copy left, pizza right] [stats strip, h-24].
 * The pizza is absolutely placed so it reaches past the wave into the strip and "bridges" the two.
 */
export function Hero({
  stats,
}: {
  stats: { restaurants: number; items: number }
}) {
  return (
    // -mt-16 / pt-16 slide the hero under the transparent navbar
    <section className="relative -mt-16 flex min-h-[600px] flex-col overflow-hidden bg-background pt-16 lg:h-[100svh] lg:max-h-[960px] dark:bg-[#221914]">
      <LightBackdrop />
      <DarkBackdrop />

      {/* Copy */}
      <div className="relative z-20 container-page flex flex-1 items-center py-8 lg:py-4">
        <motion.div
          className="w-full max-w-xl lg:w-[48%] lg:max-w-none"
          initial="hidden"
          animate="show"
          transition={{ staggerChildren: 0.1 }}
        >
          <motion.h1
            variants={item}
            className="text-[clamp(2.3rem,min(5.2vw,8.4vh),4.4rem)] leading-[1.05] text-white [text-shadow:0_2px_18px_rgba(80,10,8,0.35)] dark:text-[#F8EFE4] dark:[text-shadow:none]"
          >
            <span className="text-gold dark:text-[#F59E0B]">
              Hot &amp; Fresh
            </span>{" "}
            Pizza Delivered to Your Door
          </motion.h1>
          <motion.p
            variants={item}
            className="mt-4 max-w-md text-[clamp(0.9rem,1.9vh,1.05rem)] leading-relaxed text-white/85 dark:text-[#F8EFE4]/80"
          >
            From classic favorites to creative new combinations, order from
            local pizza shops and pick the day it arrives.
          </motion.p>

          <motion.div
            variants={item}
            className="mt-6 flex flex-wrap items-center gap-3 lg:mt-7"
          >
            <Button
              asChild
              className="h-12 gap-2 bg-gold px-7 text-[#1E1E1E] shadow-[0_14px_26px_-12px_rgba(0,0,0,0.55)] hover:bg-[#FACC15] hover:brightness-100 dark:bg-[#F59E0B] dark:text-[#1c1410] dark:shadow-none dark:hover:bg-[#F59E0B]"
            >
              <Link href="/menu">
                Explore Pizza Menu
                <ArrowRight className="size-4" />
              </Link>
            </Button>
            {/* Light: translucent white outline pill. Dark: solid amber pill. */}
            <Button
              asChild
              className="h-12 gap-2 border border-white/70 bg-white/10 px-7 text-white backdrop-blur-sm hover:bg-white/20 dark:border-0 dark:bg-[#F59E0B] dark:text-[#1c1410] dark:backdrop-blur-none dark:hover:bg-[#F59E0B]"
            >
              <a href="#how-it-works">
                <Play className="size-3.5 fill-current dark:hidden" />
                How it works
              </a>
            </Button>
          </motion.div>
        </motion.div>
      </div>

      {/* Pizza: on desktop it spans from under the navbar to the bottom of the stats strip, so it straddles the wave */}
      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="relative z-10 h-[340px] sm:h-[420px] lg:absolute lg:top-12 lg:right-0 lg:bottom-0 lg:h-auto lg:w-[56%] xl:right-[1%]"
      >
        <PizzaShadow />
        <div className="absolute inset-0">
          <PizzaStage />
        </div>
      </motion.div>

      {/* Stats strip, on the clean canvas right under the wave */}
      <motion.div
        variants={item}
        initial="hidden"
        animate="show"
        transition={{ delayChildren: 0.5 }}
        className="relative z-20 h-24 shrink-0"
      >
        <div className="container-page flex h-full items-center gap-6 sm:gap-10">
          <Stat
            icon={<Store className="size-5" />}
            value={stats.restaurants}
            label="Restaurants"
          />
          <span className="h-10 w-px bg-border dark:bg-white/15" aria-hidden />
          <Stat
            icon={<UtensilsCrossed className="size-5" />}
            value={stats.items}
            label="Menu items"
          />
        </div>
      </motion.div>
    </section>
  )
}

/** Soft ground shadow under the levitating pizza; it breathes in time with the bob so the pizza reads as floating. */
function PizzaShadow() {
  const reduced = useReducedMotion()
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none absolute top-1/2 left-1/2 h-[52%] w-[62%] -translate-x-[47%] -translate-y-[32%] rounded-[50%] bg-[radial-gradient(closest-side,rgba(40,4,2,0.55),rgba(40,4,2,0.28)_62%,transparent)] blur-2xl dark:bg-[radial-gradient(closest-side,rgba(0,0,0,0.6),transparent)]"
      animate={
        reduced
          ? undefined
          : { scale: [1, 0.92, 1], opacity: [0.95, 0.7, 0.95] }
      }
      transition={{ duration: 5.24, repeat: Infinity, ease: "easeInOut" }}
    />
  )
}

/**
 * Light-mode backdrop: rich crimson with warm studio light behind the pizza, fine grain,
 * and an organic wave that melts the hero into the page canvas. The wave is filled with the page
 * background colour, so it always matches the stats strip beneath it.
 */
function LightBackdrop() {
  return (
    <div
      className="pointer-events-none absolute inset-x-0 top-0 bottom-24 dark:hidden"
      aria-hidden
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_74%_44%,rgba(255,132,86,0.42),transparent_55%),radial-gradient(ellipse_at_6%_0%,rgba(255,255,255,0.12),transparent_42%),linear-gradient(135deg,#8B1A16_0%,#A61F19_48%,#C8281E_100%)]" />
      <div
        className="absolute inset-0 opacity-[0.08] mix-blend-overlay"
        style={{ backgroundImage: NOISE }}
      />
      <svg
        className="absolute inset-x-0 bottom-0 h-[clamp(64px,14vh,150px)] w-full fill-background"
        viewBox="0 0 1440 150"
        preserveAspectRatio="none"
      >
        <path d="M0 70C140 128 300 150 470 118C650 84 760 14 960 24C1160 34 1260 108 1440 62V150H0Z" />
      </svg>
    </div>
  )
}

/** Dark-mode backdrop: espresso gradient, warm light pools, organic vignette, fine grain and drifting basil. */
function DarkBackdrop() {
  return (
    <div
      className="pointer-events-none absolute inset-0 hidden dark:block"
      aria-hidden
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_72%_45%,rgba(245,158,11,0.16),transparent_55%),radial-gradient(ellipse_at_8%_8%,rgba(176,106,70,0.25),transparent_45%),linear-gradient(135deg,#2a1d16_0%,#221914_45%,#1B1B1B_100%)]" />
      <div
        className="absolute inset-0 opacity-[0.09] mix-blend-overlay"
        style={{ backgroundImage: NOISE }}
      />
      <div className="absolute inset-0 shadow-[inset_0_0_180px_rgba(0,0,0,0.6)]" />
      <Leaf
        className="absolute bottom-[5%] left-[2%] size-20 -rotate-12"
        delay={0}
      />
      <Leaf
        className="absolute bottom-[14%] left-[9%] size-10 rotate-45 opacity-80 blur-[1px]"
        delay={1.2}
      />
      <Leaf
        className="absolute bottom-[2%] left-[40%] size-12 rotate-12 opacity-70 blur-[1.5px]"
        delay={2.1}
      />
      <Leaf
        className="absolute top-[22%] right-[3%] size-14 rotate-[30deg] opacity-80"
        delay={0.7}
      />
      <Leaf
        className="absolute top-[16%] right-[34%] size-9 -rotate-[20deg] opacity-60 blur-[1.5px]"
        delay={1.7}
      />
    </div>
  )
}

function Leaf({ className, delay }: { className: string; delay: number }) {
  const reduced = useReducedMotion()
  return (
    <motion.div
      className={className}
      animate={reduced ? undefined : { y: [0, -14, 0], rotate: [-6, 6, -6] }}
      transition={{
        duration: 7 + delay,
        repeat: Infinity,
        ease: "easeInOut",
        delay,
      }}
    >
      <svg
        viewBox="0 0 64 64"
        className="size-full drop-shadow-[0_8px_10px_rgba(0,0,0,0.5)]"
      >
        <path d="M32 3C13 15 7 38 32 61c25-23 19-46 0-58Z" fill="#3f8f3a" />
        <path
          d="M32 3C22 15 20 40 32 61c-12-23-8-46 0-58Z"
          fill="#57a74d"
          opacity="0.55"
        />
        <path d="M32 8v52" stroke="#2c6b2a" strokeWidth="1.6" />
      </svg>
    </motion.div>
  )
}

/** Light: bold charcoal number, muted label, red/gold accents. Dark: the same layout in the dark palette. */
function Stat({
  icon,
  value,
  label,
}: {
  icon: React.ReactNode
  value: number
  label: string
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary/10 text-primary dark:bg-[#F59E0B]/15 dark:text-[#F59E0B]">
        {icon}
      </span>
      <div>
        <p className="font-display text-3xl leading-none text-[#1E1E1E] sm:text-4xl dark:text-[#F8EFE4]">
          {value}
        </p>
        <span
          className="mt-1.5 block h-0.5 w-6 rounded-full bg-gold dark:bg-[#F59E0B]"
          aria-hidden
        />
        <p className="mt-1 text-xs font-medium text-muted-foreground dark:text-[#F8EFE4]/70">
          {label}
        </p>
      </div>
    </div>
  )
}
