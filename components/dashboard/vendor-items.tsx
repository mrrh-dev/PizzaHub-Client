"use client"

import { useState } from "react"
import Link from "next/link"
import { Eye, Pause, Pencil, Play, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { api, ApiError, errorMessage } from "@/lib/api"
import { useApi } from "@/lib/use-api"
import type { MenuItem } from "@/lib/types"
import { formatDate, formatPrice } from "@/lib/utils"
import { StatusBadge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { EmptyState, ErrorState } from "@/components/states"
import { DataTable, PageHeader, TableSkeleton } from "./ui"
import { ItemForm } from "./item-form"

type Mode = { type: "view" | "edit" | "delete"; item: MenuItem } | null

export function VendorItems() {
  const { data, error, loading, reload } =
    useApi<MenuItem[]>("/api/vendor/items")
  const [mode, setMode] = useState<Mode>(null)
  const [busy, setBusy] = useState(false)

  async function run(action: () => Promise<unknown>, success: string) {
    setBusy(true)
    try {
      await action()
      toast.success(success)
      setMode(null)
      await reload()
    } catch (e) {
      if (e instanceof ApiError && e.code === "PLAN_LIMIT")
        toast.error(e.message)
      else toast.error(errorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  const toggle = (item: MenuItem) =>
    run(
      () =>
        api(`/api/vendor/items/${item._id}/availability`, {
          method: "PATCH",
          body: { available: item.status === "inactive" },
        }),
      item.status === "inactive" ? "Item is available again" : "Item paused"
    )

  return (
    <>
      <PageHeader
        title="My menu items"
        text="Everything you have listed, with its approval status."
        action={
          <Button asChild>
            <Link href="/dashboard/vendor/items/new">Add menu item</Link>
          </Button>
        }
      />
      {loading ? (
        <TableSkeleton />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : !data?.length ? (
        <EmptyState
          title="No menu items yet"
          text="Add your first pizza so customers can find it."
          action={
            <Button asChild>
              <Link href="/dashboard/vendor/items/new">Add menu item</Link>
            </Button>
          }
        />
      ) : (
        <DataTable
          head={["Item", "Category", "Price", "Location", "Status", "Actions"]}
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
                  <span className="font-medium">{item.itemName}</span>
                </div>
              </td>
              <td className="whitespace-nowrap text-muted-foreground">
                {item.category}
              </td>
              <td>{formatPrice(item.price)}</td>
              <td className="whitespace-nowrap text-muted-foreground">
                {item.location}
              </td>
              <td>
                <StatusBadge status={item.status} />
              </td>
              <td>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="View details"
                    onClick={() => setMode({ type: "view", item })}
                  >
                    <Eye className="size-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Edit"
                    onClick={() => setMode({ type: "edit", item })}
                  >
                    <Pencil className="size-4" />
                  </Button>
                  {(item.status === "approved" ||
                    item.status === "inactive") && (
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={
                        item.status === "approved"
                          ? "Pause item"
                          : "Make available"
                      }
                      disabled={busy}
                      onClick={() => toggle(item)}
                    >
                      {item.status === "approved" ? (
                        <Pause className="size-4" />
                      ) : (
                        <Play className="size-4" />
                      )}
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Delete"
                    className="text-danger"
                    onClick={() => setMode({ type: "delete", item })}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </DataTable>
      )}

      <Dialog open={mode !== null} onOpenChange={(o) => !o && setMode(null)}>
        {mode?.type === "view" && (
          <DialogContent
            title={mode.item.itemName}
            description={`${mode.item.category} · ${formatPrice(mode.item.price)}`}
          >
            <div className="grid grid-cols-3 gap-2">
              {mode.item.images.map((s) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={s}
                  src={s}
                  alt=""
                  className="aspect-square rounded-lg object-cover"
                />
              ))}
            </div>
            <p className="mt-4 text-sm leading-relaxed whitespace-pre-line">
              {mode.item.description}
            </p>
            <p className="mt-4 text-sm text-muted-foreground">
              {mode.item.location} · added {formatDate(mode.item.createdAt)}
            </p>
            <div className="mt-3">
              <StatusBadge status={mode.item.status} />
            </div>
          </DialogContent>
        )}
        {mode?.type === "edit" && (
          <DialogContent
            title="Edit menu item"
            description="Saving sends the item back for admin review."
            className="max-w-2xl"
          >
            <ItemForm
              item={mode.item}
              onSaved={() => {
                setMode(null)
                reload()
              }}
            />
          </DialogContent>
        )}
        {mode?.type === "delete" && (
          <DialogContent
            title="Delete this item?"
            description={`“${mode.item.itemName}” will be removed permanently.`}
          >
            <div className="flex justify-end gap-3">
              <Button variant="soft" onClick={() => setMode(null)}>
                Keep it
              </Button>
              <Button
                variant="danger"
                loading={busy}
                onClick={() =>
                  run(
                    () =>
                      api(`/api/vendor/items/${mode.item._id}`, {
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
        )}
      </Dialog>
    </>
  )
}
