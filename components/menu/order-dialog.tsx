"use client"

import { useState } from "react"
import Link from "next/link"
import { toast } from "sonner"
import { ShoppingBag } from "lucide-react"
import { api, errorMessage } from "@/lib/api"
import { notifyOrdersChanged } from "@/lib/order-events"
import type { MenuItem } from "@/lib/types"
import { formatPrice } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog"
import { Field, Input, Textarea } from "@/components/ui/input"

export function OrderDialog({ item }: { item: MenuItem }) {
  const [open, setOpen] = useState(false)
  const [placed, setPlaced] = useState(false)
  const [loading, setLoading] = useState(false)
  const today = new Date().toISOString().slice(0, 10)

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    setLoading(true)
    try {
      await api("/api/orders", {
        method: "POST",
        body: {
          itemId: item._id,
          deliveryDate: form.get("deliveryDate"),
          deliveryAddress: form.get("deliveryAddress"),
          message: form.get("message"),
        },
      })
      toast.success("Order placed. The restaurant will review it shortly.")
      notifyOrdersChanged()
      setPlaced(true)
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o)
        if (!o) setPlaced(false)
      }}
    >
      <DialogTrigger asChild>
        <Button className="h-12 w-full sm:w-auto sm:px-10">
          <ShoppingBag className="size-4" />
          Order now
        </Button>
      </DialogTrigger>
      <DialogContent
        title={placed ? "Order placed" : "Place your order"}
        description={
          placed ? undefined : `${item.itemName} · ${formatPrice(item.price)}`
        }
      >
        {placed ? (
          <div className="space-y-5">
            <p className="text-sm text-muted-foreground">
              Your order is pending. You can follow it, or cancel it while it is
              still pending, from your dashboard.
            </p>
            <Button asChild className="w-full">
              <Link href="/dashboard/customer/orders">View my orders</Link>
            </Button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <Field label="Delivery date" htmlFor="deliveryDate">
              <Input
                id="deliveryDate"
                name="deliveryDate"
                type="date"
                min={today}
                defaultValue={today}
                required
              />
            </Field>
            <Field label="Delivery address" htmlFor="deliveryAddress">
              <Input
                id="deliveryAddress"
                name="deliveryAddress"
                placeholder="House, road, area, city"
                minLength={5}
                maxLength={250}
                required
              />
            </Field>
            <Field label="Special instructions (optional)" htmlFor="message">
              <Textarea
                id="message"
                name="message"
                maxLength={500}
                placeholder="Extra cheese, ring the bell twice…"
              />
            </Field>
            <Button type="submit" loading={loading} className="w-full">
              Place order
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
