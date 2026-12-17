import Link from "next/link"
import { MapPin, Sparkles } from "lucide-react"
import type { MenuItem } from "@/lib/types"
import { formatPrice } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar } from "@/components/layout/user-menu"

export function ItemCard({ item }: { item: MenuItem }) {
  const vendorName =
    item.vendor?.businessName || item.vendor?.name || "Restaurant"
  return (
    <article className="hot-card group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md">
      <div className="relative aspect-[16/10] overflow-hidden bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.images[0]}
          alt={item.itemName}
          loading="lazy"
          className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {item.vendor?.isPremium && (
          <Badge
            tone="primary"
            className="absolute top-2 left-2 bg-background/90 px-2 py-0.5 text-[10px] backdrop-blur"
          >
            <Sparkles className="size-3" />
            Premium
          </Badge>
        )}
      </div>
      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-1 font-display text-lg leading-snug">
            {item.itemName}
          </h3>
          <p className="hot-accent shrink-0 text-base font-semibold text-primary">
            {formatPrice(item.price)}
          </p>
        </div>
        <p className="hot-muted mt-0.5 line-clamp-1 text-[11px] text-muted-foreground">
          {item.category}
        </p>
        <div className="mt-2 flex items-center justify-between gap-3 text-xs text-muted-foreground">
          <span className="hot-muted flex min-w-0 items-center gap-1">
            <MapPin className="size-3.5 shrink-0" />
            <span className="line-clamp-1">{item.location}</span>
          </span>
          <span className="flex min-w-0 items-center gap-1.5">
            <Avatar
              name={vendorName}
              image={item.vendor?.image}
              className="size-5 text-[10px]"
            />
            <span className="item-card-vendor line-clamp-1 max-w-24 transition-colors">
              {vendorName}
            </span>
          </span>
        </div>
        <Button
          asChild
          variant="gold"
          className="item-card-cta mt-3 h-8 rounded-lg text-xs bg-[#c8281e] text-white hover:bg-[#c8281e]/90 dark:border dark:border-foreground/25 dark:bg-transparent dark:text-foreground dark:hover:bg-foreground/5"
        >
          <Link href={`/menu/${item._id}`}>View Details</Link>
        </Button>
      </div>
    </article>
  )
}

export function ItemCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="aspect-[16/10] animate-pulse bg-muted" />
      <div className="space-y-2.5 p-3.5 sm:p-4">
        <div className="h-5 w-3/4 animate-pulse rounded bg-muted" />
        <div className="h-3.5 w-1/3 animate-pulse rounded bg-muted" />
        <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
        <div className="mt-3 h-8 animate-pulse rounded-lg bg-muted" />
      </div>
    </div>
  )
}
