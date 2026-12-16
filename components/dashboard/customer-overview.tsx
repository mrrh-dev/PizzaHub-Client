"use client"

import Link from "next/link"
import {
  Ban,
  CheckCircle2,
  Hourglass,
  ShoppingBag,
  XCircle,
} from "lucide-react"
import { useApi } from "@/lib/use-api"
import { Button } from "@/components/ui/button"
import { ErrorState } from "@/components/states"
import { DonutCard, PageHeader, StatCard, StatGrid, StatSkeletons } from "./ui"

interface Overview {
  total: number
  pending: number
  accepted: number
  rejected: number
  cancelled: number
}

export function CustomerOverview() {
  const { data, error, loading, reload } = useApi<Overview>(
    "/api/customer/overview"
  )
  return (
    <>
      <PageHeader
        title="My overview"
        text="Your orders at a glance."
        action={
          <Button asChild>
            <Link href="/menu">Order something</Link>
          </Button>
        }
      />
      {loading ? (
        <StatSkeletons n={4} />
      ) : error || !data ? (
        <ErrorState
          message={error ?? "Could not load the overview"}
          onRetry={reload}
        />
      ) : (
        <div className="space-y-6">
          <StatGrid>
            <StatCard
              label="Total orders"
              value={data.total}
              icon={ShoppingBag}
            />
            <StatCard
              label="Pending orders"
              value={data.pending}
              icon={Hourglass}
            />
            <StatCard
              label="Accepted orders"
              value={data.accepted}
              icon={CheckCircle2}
            />
            <StatCard
              label="Rejected orders"
              value={data.rejected}
              icon={XCircle}
            />
            <StatCard
              label="Cancelled orders"
              value={data.cancelled}
              icon={Ban}
            />
          </StatGrid>
          <div className="max-w-xl">
            <DonutCard
              title="Orders by status"
              data={[
                { name: "pending", value: data.pending },
                { name: "accepted", value: data.accepted },
                { name: "rejected", value: data.rejected },
                { name: "cancelled", value: data.cancelled },
              ]}
            />
          </div>
        </div>
      )}
    </>
  )
}
