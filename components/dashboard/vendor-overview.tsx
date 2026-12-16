"use client"

import Link from "next/link"
import {
  CheckCircle2,
  ClipboardList,
  Crown,
  UtensilsCrossed,
  Hourglass,
} from "lucide-react"
import { useApi } from "@/lib/use-api"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ErrorState } from "@/components/states"
import {
  ChartCard,
  DonutCard,
  PageHeader,
  StatCard,
  StatGrid,
  StatSkeletons,
} from "./ui"

interface Overview {
  totalItems: number
  activeItems: number
  pendingOrders: number
  acceptedOrders: number
  plan: "free" | "premium"
  itemsByStatus: Record<string, number>
  ordersByStatus: Record<string, number>
}

const series = (o: Record<string, number>, keys: string[]) =>
  keys.map((k) => ({ name: k, value: o[k] ?? 0 }))

export function VendorOverview() {
  const { data, error, loading, reload } = useApi<Overview>(
    "/api/vendor/overview"
  )
  return (
    <>
      <PageHeader
        title="Vendor overview"
        text="How your restaurant is doing right now."
        action={
          <Button asChild>
            <Link href="/dashboard/vendor/items/new">Add menu item</Link>
          </Button>
        }
      />
      {loading ? (
        <StatSkeletons n={5} />
      ) : error || !data ? (
        <ErrorState
          message={error ?? "Could not load the overview"}
          onRetry={reload}
        />
      ) : (
        <div className="space-y-6">
          <StatGrid>
            <StatCard
              label="Total menu items"
              value={data.totalItems}
              icon={UtensilsCrossed}
            />
            <StatCard
              label="Active menu items"
              value={data.activeItems}
              icon={CheckCircle2}
              hint="Approved and visible to customers"
            />
            <StatCard
              label="Pending customer orders"
              value={data.pendingOrders}
              icon={Hourglass}
            />
            <StatCard
              label="Accepted orders"
              value={data.acceptedOrders}
              icon={ClipboardList}
            />
            <StatCard
              label="Current plan"
              icon={Crown}
              value={<span className="capitalize">{data.plan}</span>}
              hint={
                data.plan === "free"
                  ? "Up to 3 active items"
                  : "Unlimited items"
              }
            />
          </StatGrid>
          <div className="grid gap-6 lg:grid-cols-2">
            <ChartCard
              title="Orders by status"
              data={series(data.ordersByStatus, [
                "pending",
                "accepted",
                "rejected",
                "cancelled",
              ])}
            />
            <DonutCard
              title="Menu items by status"
              data={series(data.itemsByStatus, [
                "approved",
                "pending",
                "rejected",
                "inactive",
              ])}
            />
          </div>
          {data.plan === "free" && (
            <Badge tone="primary" className="normal-case">
              Premium gives you unlimited items and featured placement.
            </Badge>
          )}
        </div>
      )}
    </>
  )
}
