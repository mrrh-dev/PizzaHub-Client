import { PaymentSuccess } from "@/components/dashboard/payment-success"
import { requireUser } from "@/lib/session"

export default async function PaymentSuccessPage() {
  await requireUser("/payment/success")
  return <PaymentSuccess />
}
