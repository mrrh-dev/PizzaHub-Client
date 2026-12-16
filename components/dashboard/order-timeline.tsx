import { Check, CircleDot, X } from "lucide-react"
import type { Order } from "@/lib/types"
import { cn, formatDate } from "@/lib/utils"

/** Visual history of an order: placed, then its outcome. */
export function OrderTimeline({
  order,
}: {
  order: Pick<Order, "status" | "createdAt">
}) {
  const outcome =
    order.status === "accepted"
      ? { label: "Accepted by the restaurant", tone: "done" as const }
      : order.status === "rejected"
        ? { label: "Rejected by the restaurant", tone: "bad" as const }
        : order.status === "cancelled"
          ? { label: "Cancelled by the customer", tone: "bad" as const }
          : { label: "Waiting for the restaurant", tone: "current" as const }

  const steps = [
    {
      label: "Order placed",
      note: formatDate(order.createdAt),
      tone: "done" as const,
    },
    outcome,
  ]

  return (
    <ol className="space-y-0">
      {steps.map((s, i) => (
        <li key={s.label} className="relative flex gap-3 pb-5 last:pb-0">
          {i < steps.length - 1 && (
            <span className="absolute top-7 left-[13px] h-[calc(100%-1.75rem)] w-px bg-border" />
          )}
          <span
            className={cn(
              "z-10 grid size-7 shrink-0 place-items-center rounded-full",
              s.tone === "done" && "bg-success text-white",
              s.tone === "bad" && "bg-danger text-white",
              s.tone === "current" && "bg-warning/20 text-warning"
            )}
          >
            {s.tone === "done" ? (
              <Check className="size-4" />
            ) : s.tone === "bad" ? (
              <X className="size-4" />
            ) : (
              <CircleDot className="size-4" />
            )}
          </span>
          <div>
            <p className="text-sm font-medium">{s.label}</p>
            {"note" in s && (
              <p className="text-xs text-muted-foreground">{s.note}</p>
            )}
          </div>
        </li>
      ))}
    </ol>
  )
}
