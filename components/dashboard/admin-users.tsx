"use client"

import { useState } from "react"
import { Ban, Eye, ShieldCheck } from "lucide-react"
import { toast } from "sonner"
import { api, errorMessage } from "@/lib/api"
import { useApi } from "@/lib/use-api"
import type { AdminUser } from "@/lib/types"
import { formatDate } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { EmptyState, ErrorState } from "@/components/states"
import { Avatar } from "@/components/layout/user-menu"
import { DataTable, PageHeader, TableSkeleton } from "./ui"
import { FilterBar } from "./filter-bar"

export function AdminUsers() {
  const [params, setParams] = useState({ q: "", role: "" })
  const qs = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v)
  ).toString()
  const { data, error, loading, reload } = useApi<AdminUser[]>(
    `/api/admin/users${qs ? `?${qs}` : ""}`
  )
  const [detail, setDetail] = useState<AdminUser | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  async function openDetails(user: AdminUser) {
    try {
      setDetail(await api<AdminUser>(`/api/admin/users/${user.id}`))
    } catch (e) {
      toast.error(errorMessage(e))
    }
  }

  async function toggleBlock(user: AdminUser) {
    setBusyId(user.id)
    try {
      await api(`/api/admin/users/${user.id}/block`, {
        method: "PATCH",
        body: { blocked: !user.isBlocked },
      })
      toast.success(
        user.isBlocked
          ? `${user.name} was unblocked`
          : `${user.name} was blocked`
      )
      await reload()
    } catch (e) {
      toast.error(errorMessage(e))
    } finally {
      setBusyId(null)
    }
  }

  return (
    <>
      <PageHeader
        title="Manage users"
        text="Search accounts, review details and block or unblock access."
      />
      <FilterBar
        placeholder="Search by name or email"
        filterLabel="All roles"
        options={["customer", "vendor", "admin"]}
        onChange={(q, role) => setParams({ q, role })}
      />
      {loading ? (
        <TableSkeleton />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : !data?.length ? (
        <EmptyState
          title="No users found"
          text="Try a different search or role."
        />
      ) : (
        <DataTable
          head={["User", "Role", "Plan", "Joined", "Status", "Actions"]}
        >
          {data.map((u) => (
            <tr key={u.id}>
              <td>
                <div className="flex min-w-52 items-center gap-3">
                  <Avatar name={u.name} image={u.image} />
                  <div className="min-w-0">
                    <p className="truncate font-medium">{u.name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {u.email}
                    </p>
                  </div>
                </div>
              </td>
              <td>
                <Badge tone={u.role === "admin" ? "primary" : "neutral"}>
                  {u.role}
                </Badge>
              </td>
              <td className="text-muted-foreground capitalize">
                {u.role === "vendor" ? u.subscriptionPlan : "—"}
              </td>
              <td className="whitespace-nowrap text-muted-foreground">
                {formatDate(u.createdAt)}
              </td>
              <td>
                {u.isBlocked ? (
                  <Badge tone="danger">Blocked</Badge>
                ) : (
                  <Badge tone="success">Active</Badge>
                )}
              </td>
              <td>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="View user"
                    onClick={() => openDetails(u)}
                  >
                    <Eye className="size-4" />
                  </Button>
                  {u.role !== "admin" && (
                    <Button
                      size="sm"
                      variant={u.isBlocked ? "soft" : "outline"}
                      disabled={busyId === u.id}
                      onClick={() => toggleBlock(u)}
                    >
                      {u.isBlocked ? (
                        <>
                          <ShieldCheck className="size-4" />
                          Unblock
                        </>
                      ) : (
                        <>
                          <Ban className="size-4" />
                          Block
                        </>
                      )}
                    </Button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </DataTable>
      )}

      <Dialog open={!!detail} onOpenChange={(o) => !o && setDetail(null)}>
        {detail && (
          <DialogContent title={detail.name} description={detail.email}>
            <dl className="divide-y divide-border text-sm [&_dt]:text-muted-foreground [&>div]:flex [&>div]:justify-between [&>div]:py-2.5">
              <div>
                <dt>Role</dt>
                <dd className="capitalize">{detail.role}</dd>
              </div>
              {detail.role === "vendor" && (
                <div>
                  <dt>Restaurant</dt>
                  <dd>{detail.businessName ?? "—"}</dd>
                </div>
              )}
              {detail.role === "vendor" && (
                <div>
                  <dt>Plan</dt>
                  <dd className="capitalize">{detail.subscriptionPlan}</dd>
                </div>
              )}
              {detail.role === "vendor" && (
                <div>
                  <dt>Menu items</dt>
                  <dd>{detail.itemCount}</dd>
                </div>
              )}
              {detail.role !== "admin" && (
                <div>
                  <dt>Orders</dt>
                  <dd>{detail.orderCount}</dd>
                </div>
              )}
              <div>
                <dt>Joined</dt>
                <dd>{formatDate(detail.createdAt)}</dd>
              </div>
              <div>
                <dt>Status</dt>
                <dd>{detail.isBlocked ? "Blocked" : "Active"}</dd>
              </div>
            </dl>
          </DialogContent>
        )}
      </Dialog>
    </>
  )
}
