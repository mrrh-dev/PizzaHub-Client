import { BlockedNotice } from "@/components/blocked-notice"
import { requireUser } from "@/lib/session"

/** Item details are private: signed-out visitors are sent to Sign In and return here afterwards. */
export default async function ItemLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const user = await requireUser(`/menu/${id}`)
  if (user.isBlocked) return <BlockedNotice />
  return children
}
