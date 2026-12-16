import { BlockedNotice } from "@/components/blocked-notice"
import { requireUser } from "@/lib/session"

/** Every dashboard route requires a signed-in, unblocked user. Role checks live in each role layout. */
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await requireUser("/dashboard")
  if (user.isBlocked) return <BlockedNotice />
  return children
}
