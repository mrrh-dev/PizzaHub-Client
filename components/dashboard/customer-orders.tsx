"use client"

import { useState } from "react"
import Link from "next/link"
import { Eye } from "lucide-react"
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

export function CustomerOrders() {
  const { data, error, loading, reload } = useApi<Order[]>("/api/orders/mine")
  const [selected, setSelected] = useState<Order | null>(null)
  const [cancelling, setCancelling] = useState<Order | null>(null)
  const [busy, setBusy] = useState(false)

  async function cancel() {
    if (!cancelling) return
    setBusy(true)
    try {
      await api(`/api/orders/${cancelling._id}/cancel`, { method: "PATCH" })
      toast.success("Order cancelled")
      notifyOrdersChanged()
      setCancelling(null)
    } catch (e) {
      toast.error(errorMessage(e))
      setCancelling(null)
    } finally {
      setBusy(false)
    }
    await reload()
  }

  return (
    <>
      <PageHeader
        title="My orders"
        text="Track every order. You can cancel while it is still pending."
      />
      {loading ? (
        <TableSkeleton />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : !data?.length ? (
        <EmptyState
          title="You have not ordered yet"
          text="Find a pizza you like and place your first order."
          action={
            <Button asChild>
              <Link href="/menu">Browse menu</Link>
            </Button>
          }
        />
      ) : (
        <DataTable
          head={[
            "Item",
            "Restaurant",
            "Delivery date",
            "Delivery address",
            "Requested",
            "Status",
            "Actions",
          ]}
        >
          {data.map((o) => (
            <tr key={o._id}>
              <td>
                <div className="flex min-w-44 items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={o.item.images[0]}
                    alt=""
                    className="size-11 rounded-lg object-cover"
                  />
                  <span className="font-medium">{o.item.itemName}</span>
                </div>
              </td>
              <td className="whitespace-nowrap">
                {o.vendor.businessName || o.vendor.name}
              </td>
              <td className="whitespace-nowrap">
                {formatDate(o.deliveryDate)}
              </td>
              <td className="max-w-48 truncate" title={o.deliveryAddress}>
                {o.deliveryAddress}
              </td>
              <td className="whitespace-nowrap text-muted-foreground">
                {formatDate(o.createdAt)}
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
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setCancelling(o)}
                    >
                      Cancel
                    </Button>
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
            <OrderDetails order={selected} as="customer" />
          </DialogContent>
        )}
      </Dialog>
      <Dialog
        open={!!cancelling}
        onOpenChange={(o) => !o && setCancelling(null)}
      >
        <DialogContent
          title="Cancel this order?"
          description={cancelling?.item.itemName}
        >
          <div className="flex justify-end gap-3">
            <Button variant="soft" onClick={() => setCancelling(null)}>
              Keep order
            </Button>
            <Button variant="danger" loading={busy} onClick={cancel}>
              Cancel order
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
