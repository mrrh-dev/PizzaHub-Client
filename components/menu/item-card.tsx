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
    <article className="hot-card group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-shadow hover:shadow-lg">
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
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
            className="absolute top-3 left-3 bg-background/90 backdrop-blur"
          >
            <Sparkles className="size-3" />
            Premium
          </Badge>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="line-clamp-1 font-display text-xl">{item.itemName}</h3>
          <p className="hot-accent shrink-0 text-lg font-semibold text-primary">
            {formatPrice(item.price)}
          </p>
        </div>
        <p className="hot-muted mt-1 line-clamp-1 text-xs text-muted-foreground">
          {item.category}
        </p>
        <p className="hot-muted mt-3 flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin className="size-4 shrink-0" />
          <span className="line-clamp-1">{item.location}</span>
        </p>
        <div className="mt-3 flex items-center gap-2 text-sm">
          <Avatar
            name={vendorName}
            image={item.vendor?.image}
            className="size-6 text-xs"
          />
          <span className="line-clamp-1">{vendorName}</span>
        </div>
        <Button
          asChild
          variant="gold"
          className="mt-5 dark:border dark:border-foreground/25 dark:bg-transparent dark:text-foreground dark:hover:bg-foreground/5"
        >
          <Link href={`/menu/${item._id}`}>View Details</Link>
        </Button>
      </div>
    </article>
  )
}

export function ItemCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="aspect-[4/3] animate-pulse bg-muted" />
      <div className="space-y-3 p-5">
        <div className="h-5 w-3/4 animate-pulse rounded bg-muted" />
        <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
        <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
        <div className="h-11 animate-pulse rounded-full bg-muted" />
      </div>
    </div>
  )
}
