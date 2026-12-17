export const ORDERS_CHANGED_EVENT = "pizzahub:orders-changed"

/** Lets the navbar order badge refetch right after a customer places or cancels an order. */
export function notifyOrdersChanged() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(ORDERS_CHANGED_EVENT))
  }
}
