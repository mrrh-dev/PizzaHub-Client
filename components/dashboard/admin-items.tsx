"use client"

import { useState } from "react"
import { Check, Pause, Trash2, X } from "lucide-react"
import { toast } from "sonner"
import { api, errorMessage } from "@/lib/api"
import { useApi } from "@/lib/use-api"
import type { ItemStatus, MenuItem } from "@/lib/types"
import { formatPrice } from "@/lib/utils"
import { StatusBadge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { EmptyState, ErrorState } from "@/components/states"
import { DataTable, PageHeader, TableSkeleton } from "./ui"
import { FilterBar } from "./filter-bar"

export function AdminItems() {
  const [params, setParams] = useState({ q: "", status: "" })
  const qs = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v)
  ).toString()
  const { data, error, loading, reload } = useApi<MenuItem[]>(
    `/api/admin/menu-items${qs ? `?${qs}` : ""}`
  )
  const [busyId, setBusyId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<MenuItem | null>(null)

  async function run(
    id: string,
    action: () => Promise<unknown>,
    message: string
  ) {
    setBusyId(id)
    try {
      await action()
      toast.success(message)
      setDeleting(null)
      await reload()
    } catch (e) {
      toast.error(errorMessage(e))
    } finally {
      setBusyId(null)
    }
  }

  const setStatus = (item: MenuItem, status: ItemStatus, message: string) =>
    run(
      item._id,
      () =>
        api(`/api/admin/menu-items/${item._id}/status`, {
          method: "PATCH",
          body: { status },
        }),
      message
    )

  return (
    <>
      <PageHeader
        title="Manage menu items"
        text="Review submissions, change the status of published items, or remove inappropriate ones."
      />
      <FilterBar
        placeholder="Search by item, category, area or restaurant"
        filterLabel="All statuses"
        options={["pending", "approved", "rejected", "inactive"]}
        onChange={(q, status) => setParams({ q, status })}
      />
      {loading ? (
        <TableSkeleton />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : !data?.length ? (
        <EmptyState
          title="No menu items found"
          text="Try a different search or status."
        />
      ) : (
        <DataTable
          head={[
            "Item",
            "Restaurant",
            "Category",
            "Price",
            "Status",
            "Actions",
          ]}
        >
          {data.map((item) => (
            <tr key={item._id}>
              <td>
                <div className="flex min-w-48 items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.images[0]}
                    alt=""
                    className="size-11 rounded-lg object-cover"
                  />
                  <div>
                    <p className="font-medium">{item.itemName}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.location}
                    </p>
                  </div>
                </div>
              </td>
              <td className="whitespace-nowrap">
                {item.vendor?.businessName || item.vendor?.name}
              </td>
              <td className="whitespace-nowrap text-muted-foreground">
                {item.category}
              </td>
              <td>{formatPrice(item.price)}</td>
              <td>
                <StatusBadge status={item.status} />
              </td>
              <td>
                <div className="flex gap-1">
                  {item.status !== "approved" && (
                    <Button
                      size="sm"
                      disabled={busyId === item._id}
                      onClick={() =>
                        setStatus(item, "approved", "Item approved")
                      }
                    >
                      <Check className="size-4" />
                      Approve
                    </Button>
                  )}
                  {item.status === "pending" && (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={busyId === item._id}
                      onClick={() =>
                        setStatus(item, "rejected", "Item rejected")
                      }
                    >
                      <X className="size-4" />
                      Reject
                    </Button>
                  )}
                  {item.status === "approved" && (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={busyId === item._id}
                        onClick={() =>
                          setStatus(item, "inactive", "Item unpublished")
                        }
                      >
                        <Pause className="size-4" />
                        Unpublish
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={busyId === item._id}
                        onClick={() =>
                          setStatus(item, "rejected", "Item rejected")
                        }
                      >
                        <X className="size-4" />
                        Reject
                      </Button>
                    </>
                  )}
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Delete"
                    className="text-danger"
                    onClick={() => setDeleting(item)}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </DataTable>
      )}
      <Dialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}>
        <DialogContent
          title="Delete this item?"
          description={`“${deleting?.itemName}” will be removed and its pending orders cancelled.`}
        >
          <div className="flex justify-end gap-3">
            <Button variant="soft" onClick={() => setDeleting(null)}>
              Keep it
            </Button>
            <Button
              variant="danger"
              loading={busyId === deleting?._id}
              onClick={() =>
                deleting &&
                run(
                  deleting._id,
                  () =>
                    api(`/api/admin/menu-items/${deleting._id}`, {
                      method: "DELETE",
                    }),
                  "Item deleted"
                )
              }
            >
              Delete item
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
