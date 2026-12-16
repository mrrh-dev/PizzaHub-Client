"use client"

import {
  DollarSign,
  Hourglass,
  ReceiptText,
  ShieldCheck,
  Store,
  UtensilsCrossed,
  Users,
} from "lucide-react"
import { useApi } from "@/lib/use-api"
import { formatPrice } from "@/lib/utils"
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
  totalUsers: number
  totalVendors: number
  totalCustomers: number
  totalMenuItems: number
  pendingMenuItems: number
  totalTransactions: number
  revenue: number
  itemsByStatus: Record<string, number>
}

export function AdminOverview() {
  const { data, error, loading, reload } = useApi<Overview>(
    "/api/admin/overview"
  )
  return (
    <>
      <PageHeader
        title="Platform overview"
        text="Users, menu items and revenue across PizzaHub."
      />
      {loading ? (
        <StatSkeletons n={6} />
      ) : error || !data ? (
        <ErrorState
          message={error ?? "Could not load the overview"}
          onRetry={reload}
        />
      ) : (
        <div className="space-y-6">
          <StatGrid>
            <StatCard
              label="Registered users"
              value={data.totalUsers}
              icon={Users}
            />
            <StatCard label="Vendors" value={data.totalVendors} icon={Store} />
            <StatCard
              label="Customers"
              value={data.totalCustomers}
              icon={ShieldCheck}
            />
            <StatCard
              label="Menu items"
              value={data.totalMenuItems}
              icon={UtensilsCrossed}
            />
            <StatCard
              label="Pending menu items"
              value={data.pendingMenuItems}
              icon={Hourglass}
              hint="Waiting for review"
            />
            <StatCard
              label="Transactions"
              value={data.totalTransactions}
              icon={ReceiptText}
              hint={`${formatPrice(data.revenue)} collected`}
            />
          </StatGrid>
          <div className="grid gap-6 lg:grid-cols-2">
            <DonutCard
              title="Users by role"
              data={[
                { name: "customers", value: data.totalCustomers },
                { name: "vendors", value: data.totalVendors },
              ]}
            />
            <ChartCard
              title="Menu items by status"
              data={["pending", "approved", "rejected", "inactive"].map(
                (k) => ({ name: k, value: data.itemsByStatus[k] ?? 0 })
              )}
            />
          </div>
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <DollarSign className="size-4" />
            Revenue counts successful Premium payments only.
          </p>
        </div>
      )}
    </>
  )
}
