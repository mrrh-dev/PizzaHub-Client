"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { CheckCircle2, Loader2 } from "lucide-react"
import { api } from "@/lib/api"
import type { Subscription } from "@/lib/types"
import { formatDate } from "@/lib/utils"
import { Button } from "@/components/ui/button"

/**
 * Never trust the redirect: Premium is switched on only by the verified Stripe webhook.
 * This page polls the server until the webhook has been processed.
 */
export function PaymentSuccess() {
  const [sub, setSub] = useState<Subscription | null>(null)
  const [timedOut, setTimedOut] = useState(false)

  useEffect(() => {
    let attempts = 0
    let stop = false
    async function poll() {
      try {
        const s = await api<Subscription>("/api/vendor/subscription")
        if (s.plan === "premium") {
          setSub(s)
          return
        }
      } catch {
        /* keep polling */
      }
      if (stop) return
      if (++attempts >= 15) return setTimedOut(true)
      setTimeout(poll, 2000)
    }
    poll()
    return () => {
      stop = true
    }
  }, [])

  const confirmed = sub?.plan === "premium"
  return (
    <div className="container-page grid min-h-[60vh] place-items-center py-16 text-center">
      <div className="max-w-md">
        {confirmed ? (
          <CheckCircle2 className="mx-auto size-14 text-success" />
        ) : (
          <Loader2 className="mx-auto size-14 animate-spin text-primary" />
        )}
        <h1 className="mt-5 text-4xl">
          {confirmed
            ? "You are Premium"
            : timedOut
              ? "Payment received"
              : "Confirming your payment"}
        </h1>
        <p className="mt-3 text-muted-foreground">
          {confirmed
            ? `Unlimited menu items, the Premium badge and featured placement are active until ${formatDate(sub.expiresAt!)}.`
            : timedOut
              ? "Stripe is still confirming the payment. Your plan will update on its own in a moment — check the subscription page."
              : "Waiting for Stripe to confirm. This usually takes a few seconds."}
        </p>
        <Button asChild className="mt-7">
          <Link href="/dashboard/vendor/subscription">Go to subscription</Link>
        </Button>
      </div>
    </div>
  )
}
