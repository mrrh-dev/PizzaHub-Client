"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { ShoppingBag } from "lucide-react"
import { api } from "@/lib/api"
import { ORDERS_CHANGED_EVENT } from "@/lib/order-events"
import { cn } from "@/lib/utils"

interface Overview {
  pending: number
  accepted: number
}

/** Customer-only navbar bump: live count of active (pending + accepted) orders. */
export function OrderBadge({ overHero = false }: { overHero?: boolean }) {
  const [count, setCount] = useState<number | null>(null)

  const refresh = useCallback(() => {
    api<Overview>("/api/customer/overview")
      .then((data) => setCount(data.pending + data.accepted))
      .catch(() => {})
  }, [])

  useEffect(() => {
    refresh()
    const onChange = () => refresh()
    const onVisible = () => {
      if (document.visibilityState === "visible") refresh()
    }
    window.addEventListener(ORDERS_CHANGED_EVENT, onChange)
    window.addEventListener("focus", onChange)
    document.addEventListener("visibilitychange", onVisible)
    // Picks up vendor decisions made in another session (for example an accepted or rejected order).
    const timer = window.setInterval(refresh, 30_000)
    return () => {
      window.removeEventListener(ORDERS_CHANGED_EVENT, onChange)
      window.removeEventListener("focus", onChange)
      document.removeEventListener("visibilitychange", onVisible)
      window.clearInterval(timer)
    }
  }, [refresh])

  const value = count ?? 0
  const label =
    count === null
      ? "View my orders"
      : `${value} active ${value === 1 ? "order" : "orders"}`

  return (
    <Link
      href="/dashboard/customer/orders"
      aria-label={label}
      title={label}
      className={cn(
        "relative grid size-9 place-items-center rounded-full transition-colors hover:bg-foreground/8",
        overHero && "hover:bg-white/15 dark:hover:bg-foreground/8"
      )}
    >
      <ShoppingBag className="size-5" strokeWidth={1.8} aria-hidden />
      <span
        className={cn(
          "absolute top-0 right-0.5 grid h-4 min-w-4 place-items-center rounded-full px-1 text-[10px] leading-none font-bold tabular-nums",
          overHero
            ? "bg-gold text-[#1E1E1E] dark:bg-[#F59E0B] dark:text-[#1c1410]"
            : "bg-primary text-primary-foreground"
        )}
      >
        {value > 99 ? "99+" : value}
      </span>
    </Link>
  )
}
