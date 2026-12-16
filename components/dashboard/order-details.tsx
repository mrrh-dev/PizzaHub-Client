import type { Order } from "@/lib/types"
import { formatDate, formatPrice } from "@/lib/utils"
import { StatusBadge } from "@/components/ui/badge"
import { OrderTimeline } from "./order-timeline"

const Row = ({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) => (
  <div className="flex justify-between gap-4 py-2 text-sm">
    <dt className="shrink-0 text-muted-foreground">{label}</dt>
    <dd className="text-right">{children}</dd>
  </div>
)

export function OrderDetails({
  order,
  as,
}: {
  order: Order
  as: "customer" | "vendor"
}) {
  return (
    <div>
      <div className="flex gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={order.item.images[0]}
          alt=""
          className="size-20 rounded-xl object-cover"
        />
        <div className="min-w-0">
          <p className="font-display text-xl">{order.item.itemName}</p>
          <p className="text-sm text-muted-foreground">
            {formatPrice(order.item.price)} · {order.item.category}
          </p>
          <div className="mt-1.5">
            <StatusBadge status={order.status} />
          </div>
        </div>
      </div>
      <dl className="mt-4 divide-y divide-border">
        {as === "customer" ? (
          <Row label="Restaurant">
            {order.vendor.businessName || order.vendor.name}
          </Row>
        ) : (
          <Row label="Customer">
            {order.customer.name} · {order.customer.email}
          </Row>
        )}
        <Row label="Delivery date">{formatDate(order.deliveryDate)}</Row>
        <Row label="Delivery address">{order.deliveryAddress}</Row>
        <Row label="Requested on">{formatDate(order.createdAt)}</Row>
        <Row label="Message">{order.message || "—"}</Row>
      </dl>
      <h3 className="mt-6 mb-3 font-display text-lg">Order timeline</h3>
      <OrderTimeline order={order} />
    </div>
  )
}
