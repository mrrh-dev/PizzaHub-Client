"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { CheckCircle2, Clock, Loader2 } from "lucide-react"
import { api } from "@/lib/api"
import type { Subscription } from "@/lib/types"
import { formatDate } from "@/lib/utils"
import { Button } from "@/components/ui/button"

const ATTEMPTS = 15
const INTERVAL_MS = 2000

/**
 * Never trust the redirect: Premium is switched on only by the verified Stripe webhook.
 * This page polls the server until the webhook has been processed, then stops and lets
 * the user re-check if it has not arrived yet.
 */
export function PaymentSuccess() {
  const [sub, setSub] = useState<Subscription | null>(null)
  const [checking, setChecking] = useState(true)
  const [run, setRun] = useState(0)

  useEffect(() => {
    let cancelled = false
    let attempts = 0
    let timer: ReturnType<typeof setTimeout> | undefined
    const sessionId = new URLSearchParams(window.location.search).get(
      "session_id"
    )

    async function poll() {
      try {
        let s: Subscription | null = null
        // First try: verify the Checkout Session directly with Stripe (fallback when the webhook is late/missing).
        if (attempts === 0 && sessionId) {
          try {
            s = await api<Subscription>("/api/vendor/subscription/confirm", {
              method: "POST",
              body: { sessionId },
            })
          } catch {
            /* fall back to polling the subscription endpoint */
          }
        }
        if (!s) s = await api<Subscription>("/api/vendor/subscription")
        if (cancelled) return
        if (s.plan === "premium") {
          setSub(s)
          setChecking(false)
          return
        }
      } catch {
        /* keep polling */
      }
      if (cancelled) return
      attempts += 1
      if (attempts >= ATTEMPTS) {
        setChecking(false)
        return
      }
      timer = setTimeout(poll, INTERVAL_MS)
    }

    poll()
    return () => {
      cancelled = true
      if (timer) clearTimeout(timer)
    }
  }, [run])

  const confirmed = sub?.plan === "premium"

  function recheck() {
    setChecking(true)
    setRun((n) => n + 1)
  }

  return (
    <div className="container-page grid min-h-[60vh] place-items-center py-16 text-center">
      <div className="max-w-md">
        {confirmed ? (
          <CheckCircle2 className="mx-auto size-14 text-success" />
        ) : checking ? (
          <Loader2 className="mx-auto size-14 animate-spin text-primary" />
        ) : (
          <Clock className="mx-auto size-14 text-warning" />
        )}
        <h1 className="mt-5 text-4xl">
          {confirmed
            ? "You are Premium"
            : checking
              ? "Confirming your payment"
              : "Payment received"}
        </h1>
        <p className="mt-3 text-muted-foreground">
          {confirmed
            ? `Unlimited menu items, the Premium badge and featured placement are active until ${formatDate(sub.expiresAt!)}.`
            : checking
              ? "Waiting for Stripe to confirm. This usually takes a few seconds."
              : "Stripe is still confirming the payment. Your plan will update on its own in a moment — check the subscription page or try again."}
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          {!confirmed && !checking && (
            <Button variant="outline" onClick={recheck}>
              Check again
            </Button>
          )}
          <Button asChild>
            <Link href="/dashboard/vendor/subscription">Go to subscription</Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
