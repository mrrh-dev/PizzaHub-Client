"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowLeft, MapPin, Sparkles } from "lucide-react"
import { authClient } from "@/lib/auth-client"
import { useApi } from "@/lib/use-api"
import type { MenuItem } from "@/lib/types"
import { formatDate, formatPrice } from "@/lib/utils"
import { Badge, StatusBadge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/card"
import { ErrorState } from "@/components/states"
import { Avatar } from "@/components/layout/user-menu"
import { OrderDialog } from "./order-dialog"

export function ItemDetails({ id }: { id: string }) {
  const {
    data: item,
    error,
    loading,
    reload,
  } = useApi<MenuItem>(`/api/menu/${id}`)
  const { data: session } = authClient.useSession()
  const [active, setActive] = useState(0)
  const role = session?.user.role

  return (
    <div className="container-page py-10">
      <Button asChild variant="ghost" size="sm" className="mb-6">
        <Link href="/menu">
          <ArrowLeft className="size-4" />
          Back to menu
        </Link>
      </Button>

      {loading ? (
        <div className="grid gap-10 lg:grid-cols-2">
          <Skeleton className="aspect-[4/3]" />
          <div className="space-y-4">
            <Skeleton className="h-10 w-2/3" />
            <Skeleton className="h-5 w-1/3" />
            <Skeleton className="h-32" />
          </div>
        </div>
      ) : error || !item ? (
        <ErrorState
          message={error ?? "This menu item could not be found"}
          onRetry={reload}
        />
      ) : (
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.images[active]}
                alt={item.itemName}
                className="size-full object-cover"
              />
            </div>
            {item.images.length > 1 && (
              <div className="mt-3 grid grid-cols-5 gap-3">
                {item.images.map((src, i) => (
                  <button
                    key={src}
                    onClick={() => setActive(i)}
                    aria-label={`Show image ${i + 1}`}
                    className={`aspect-square cursor-pointer overflow-hidden rounded-xl border-2 ${i === active ? "border-primary" : "border-transparent opacity-70 hover:opacity-100"}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt="" className="size-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <Badge tone="primary">{item.category}</Badge>
            <h1 className="mt-3 text-4xl">{item.itemName}</h1>
            <p className="mt-2 text-3xl font-semibold text-primary">
              {formatPrice(item.price)}
            </p>
            <p className="mt-4 flex items-center gap-2 text-muted-foreground">
              <MapPin className="size-4" />
              {item.location}
            </p>
            <p className="mt-6 leading-relaxed whitespace-pre-line text-foreground/85">
              {item.description}
            </p>

            <div className="mt-8 flex items-center gap-3 rounded-2xl border border-border bg-card p-4">
              <Avatar
                name={item.vendor?.businessName || item.vendor?.name || "R"}
                image={item.vendor?.image}
                className="size-12"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">
                  {item.vendor?.businessName || item.vendor?.name}
                </p>
                <p className="text-sm text-muted-foreground">
                  Listed {formatDate(item.createdAt)}
                </p>
              </div>
              {item.vendor?.isPremium && (
                <Badge tone="primary">
                  <Sparkles className="size-3" />
                  Premium
                </Badge>
              )}
            </div>

            <div className="mt-8">
              {item.status !== "approved" ? (
                <p className="flex items-center gap-2 text-sm text-muted-foreground">
                  This item is <StatusBadge status={item.status} /> and cannot
                  be ordered.
                </p>
              ) : role === "customer" ? (
                <OrderDialog item={item} />
              ) : (
                <p className="rounded-xl bg-muted p-4 text-sm text-muted-foreground">
                  {role === "vendor"
                    ? "Restaurant accounts cannot place orders."
                    : "Admins cannot place customer orders."}{" "}
                  Sign in with a customer account to order.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
