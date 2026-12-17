"use client"

import { useState } from "react"
import { Check, Eye, X } from "lucide-react"
import { toast } from "sonner"
import { api, errorMessage } from "@/lib/api"
import { notifyOrdersChanged } from "@/lib/order-events"
import { useApi } from "@/lib/use-api"
import type { Order } from "@/lib/types"
import { formatDate } from "@/lib/utils"
import { StatusBadge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { EmptyState, ErrorState } from "@/components/states"
import { DataTable, PageHeader, TableSkeleton } from "./ui"
import { OrderDetails } from "./order-details"

export function VendorOrders() {
  const { data, error, loading, reload } = useApi<Order[]>("/api/vendor/orders")
  const [selected, setSelected] = useState<Order | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  async function decide(order: Order, status: "accepted" | "rejected") {
    setBusyId(order._id)
    try {
      await api(`/api/vendor/orders/${order._id}`, {
        method: "PATCH",
        body: { status },
      })
      toast.success(status === "accepted" ? "Order accepted" : "Order rejected")
      notifyOrdersChanged()
      await reload()
    } catch (e) {
      toast.error(errorMessage(e))
      await reload() // the order may have changed (for example cancelled by the customer)
    } finally {
      setBusyId(null)
    }
  }

  return (
    <>
      <PageHeader
        title="Customer orders"
        text="Accept or reject pending orders. Each order can be decided once."
      />
      {loading ? (
        <TableSkeleton />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : !data?.length ? (
        <EmptyState
          title="No orders yet"
          text="Orders from customers will show up here."
        />
      ) : (
        <DataTable
          head={[
            "Customer",
            "Item",
            "Delivery date",
            "Delivery address",
            "Message",
            "Status",
            "Actions",
          ]}
        >
          {data.map((o) => (
            <tr key={o._id}>
              <td>
                <p className="font-medium">{o.customer.name}</p>
                <p className="text-xs text-muted-foreground">
                  {o.customer.email}
                </p>
              </td>
              <td className="font-medium">{o.item.itemName}</td>
              <td className="whitespace-nowrap">
                {formatDate(o.deliveryDate)}
              </td>
              <td className="max-w-48 truncate" title={o.deliveryAddress}>
                {o.deliveryAddress}
              </td>
              <td
                className="max-w-40 truncate text-muted-foreground"
                title={o.message}
              >
                {o.message || "—"}
              </td>
              <td>
                <StatusBadge status={o.status} />
              </td>
              <td>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="View order"
                    onClick={() => setSelected(o)}
                  >
                    <Eye className="size-4" />
                  </Button>
                  {o.status === "pending" && (
                    <>
                      <Button
                        size="sm"
                        disabled={busyId === o._id}
                        onClick={() => decide(o, "accepted")}
                      >
                        <Check className="size-4" />
                        Accept
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={busyId === o._id}
                        onClick={() => decide(o, "rejected")}
                      >
                        <X className="size-4" />
                        Reject
                      </Button>
                    </>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </DataTable>
      )}
      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        {selected && (
          <DialogContent title="Order details">
            <OrderDetails order={selected} as="vendor" />
          </DialogContent>
        )}
      </Dialog>
    </>
  )
}
