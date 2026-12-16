"use client"

import { useApi } from "@/lib/use-api"
import type { Transaction } from "@/lib/types"
import { formatDate } from "@/lib/utils"
import { StatusBadge } from "@/components/ui/badge"
import { EmptyState, ErrorState } from "@/components/states"
import { Avatar } from "@/components/layout/user-menu"
import { DataTable, PageHeader, TableSkeleton } from "./ui"

export function AdminTransactions() {
  const { data, error, loading, reload } = useApi<Transaction[]>(
    "/api/admin/transactions"
  )
  return (
    <>
      <PageHeader
        title="Transactions"
        text="Premium subscription payments. These records are read-only."
      />
      {loading ? (
        <TableSkeleton />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : !data?.length ? (
        <EmptyState
          title="No transactions yet"
          text="Payments appear here after a vendor upgrades to Premium."
        />
      ) : (
        <DataTable
          head={["Vendor", "Plan", "Amount", "Payment status", "Date"]}
        >
          {data.map((t) => (
            <tr key={t._id}>
              <td>
                <div className="flex min-w-48 items-center gap-3">
                  <Avatar
                    name={t.vendor?.name ?? "?"}
                    image={t.vendor?.image}
                  />
                  <div>
                    <p className="font-medium">
                      {t.vendor?.businessName || t.vendor?.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {t.vendor?.email}
                    </p>
                  </div>
                </div>
              </td>
              <td className="capitalize">{t.plan}</td>
              <td className="font-medium whitespace-nowrap">
                {t.amount.toFixed(2)} {t.currency.toUpperCase()}
              </td>
              <td>
                <StatusBadge status={t.status} />
              </td>
              <td className="whitespace-nowrap text-muted-foreground">
                {formatDate(t.createdAt)}
              </td>
            </tr>
          ))}
        </DataTable>
      )}
    </>
  )
}
