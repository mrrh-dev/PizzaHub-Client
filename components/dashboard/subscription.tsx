"use client"

import { useState } from "react"
import { Check, Crown } from "lucide-react"
import { toast } from "sonner"
import { api, errorMessage } from "@/lib/api"
import { useApi } from "@/lib/use-api"
import { FREE_ITEM_LIMIT, PREMIUM_PRICE } from "@/lib/constants"
import type { Subscription } from "@/lib/types"
import { cn, formatDate } from "@/lib/utils"
import { Badge, StatusBadge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ErrorState } from "@/components/states"
import { Skeleton } from "@/components/ui/card"
import { DataTable, PageHeader } from "./ui"

const FREE = [
  "Up to 3 active menu items",
  "Basic vendor dashboard",
  "Order management",
]
const PREMIUM = [
  "Unlimited active menu items",
  "Premium vendor badge",
  "Featured placement on the homepage",
  "Everything in Free",
]

export function SubscriptionPage() {
  const { data, error, loading, reload } = useApi<Subscription>(
    "/api/vendor/subscription"
  )
  const [busy, setBusy] = useState(false)

  async function upgrade() {
    setBusy(true)
    try {
      const { url } = await api<{ url: string }>(
        "/api/vendor/subscription/checkout",
        { method: "POST" }
      )
      window.location.assign(url)
    } catch (e) {
      toast.error(errorMessage(e))
      setBusy(false)
    }
  }

  async function cancel() {
    setBusy(true)
    try {
      await api("/api/vendor/subscription/cancel", { method: "POST" })
      toast.success(
        "Premium will end at the close of the current billing period"
      )
      await reload()
    } catch (e) {
      toast.error(errorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  if (loading)
    return (
      <>
        <PageHeader title="Subscription" />
        <Skeleton className="h-80" />
      </>
    )
  if (error || !data)
    return (
      <>
        <PageHeader title="Subscription" />
        <ErrorState
          message={error ?? "Could not load your subscription"}
          onRetry={reload}
        />
      </>
    )

  const premium = data.plan === "premium"
  return (
    <>
      <PageHeader
        title="Subscription"
        text={
          premium
            ? `Premium is active until ${formatDate(data.expiresAt!)}.`
            : `You are on the Free plan, using ${data.activeItems} of ${FREE_ITEM_LIMIT} active items.`
        }
      />
      <div className="grid max-w-4xl gap-6 md:grid-cols-2">
        <PlanCard name="Free" price="$0" features={FREE} current={!premium} />
        <PlanCard
          name="Premium"
          price={`$${PREMIUM_PRICE}`}
          features={PREMIUM}
          current={premium}
          highlight
        >
          {premium ? (
            data.cancelling ? (
              <p className="text-sm text-muted-foreground">
                Cancelled. Premium ends on {formatDate(data.expiresAt!)}.
              </p>
            ) : (
              <Button variant="outline" loading={busy} onClick={cancel}>
                Cancel subscription
              </Button>
            )
          ) : (
            <Button loading={busy} onClick={upgrade} className="w-full">
              <Crown className="size-4" />
              Upgrade to Premium
            </Button>
          )}
          {premium && data.cancelling && (
            <Button loading={busy} onClick={upgrade} className="mt-3 w-full">
              Resubscribe
            </Button>
          )}
        </PlanCard>
      </div>

      {data.transactions.length > 0 && (
        <section className="mt-10 max-w-4xl">
          <h2 className="mb-4 font-display text-2xl">Payment history</h2>
          <DataTable head={["Date", "Plan", "Amount", "Status"]}>
            {data.transactions.map((t) => (
              <tr key={t._id}>
                <td>{formatDate(t.createdAt)}</td>
                <td className="capitalize">{t.plan}</td>
                <td>
                  {t.amount.toFixed(2)} {t.currency.toUpperCase()}
                </td>
                <td>
                  <StatusBadge status={t.status} />
                </td>
              </tr>
            ))}
          </DataTable>
        </section>
      )}
    </>
  )
}

function PlanCard({
  name,
  price,
  features,
  current,
  highlight,
  children,
}: {
  name: string
  price: string
  features: string[]
  current: boolean
  highlight?: boolean
  children?: React.ReactNode
}) {
  return (
    <Card className={cn("flex flex-col p-6", highlight && "border-primary")}>
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl">{name}</h2>
        {current && <Badge tone="primary">Current plan</Badge>}
      </div>
      <p className="mt-3 font-display text-5xl">
        {price}
        <span className="font-sans text-sm text-muted-foreground">
          {" "}
          / month
        </span>
      </p>
      <ul className="mt-5 flex-1 space-y-2.5 text-sm">
        {features.map((f) => (
          <li key={f} className="flex items-start gap-2">
            <Check className="mt-0.5 size-4 shrink-0 text-success" />
            {f}
          </li>
        ))}
      </ul>
      <div className="mt-6">{children}</div>
    </Card>
  )
}
