import Link from "next/link"
import { cn } from "@/lib/utils"

/** `overHero` renders the white-on-crimson version used while the navbar floats over the light hero. */
export function Logo({
  className,
  overHero = false,
}: {
  className?: string
  overHero?: boolean
}) {
  return (
    <Link
      href="/"
      className={cn(
        "flex items-center gap-2 font-display text-2xl leading-none",
        overHero && "text-gold dark:text-foreground",
        className
      )}
    >
      <svg
        viewBox="0 0 32 32"
        className={cn(
          "size-7",
          overHero ? "text-white dark:text-primary" : "text-primary"
        )}
        aria-hidden
      >
        <path d="M16 29 3.5 7.5a20 20 0 0 1 25 0L16 29Z" fill="currentColor" />
        <circle
          cx="12"
          cy="12.5"
          r="2.2"
          className={
            overHero ? "fill-[#c8281e] dark:fill-background" : "fill-background"
          }
        />
        <circle
          cx="19.5"
          cy="14"
          r="2.2"
          className={
            overHero ? "fill-[#c8281e] dark:fill-background" : "fill-background"
          }
        />
        <circle
          cx="16"
          cy="20"
          r="2"
          className={
            overHero ? "fill-[#c8281e] dark:fill-background" : "fill-background"
          }
        />
      </svg>
      PizzaHub
    </Link>
  )
}
