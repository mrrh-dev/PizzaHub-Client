import Link from "next/link"
import { XCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { requireUser } from "@/lib/session"

export default async function PaymentCancelPage() {
  await requireUser("/payment/cancel")
  return (
    <div className="container-page grid min-h-[60vh] place-items-center py-16 text-center">
      <div className="max-w-md">
        <XCircle className="mx-auto size-14 text-muted-foreground" />
        <h1 className="mt-5 text-4xl">Payment cancelled</h1>
        <p className="mt-3 text-muted-foreground">
          No charge was made. You can upgrade to Premium whenever you are ready.
        </p>
        <Button asChild className="mt-7">
          <Link href="/dashboard/vendor/subscription">
            Back to subscription
          </Link>
        </Button>
      </div>
    </div>
  )
}
