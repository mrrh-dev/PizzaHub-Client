import { DashboardShell } from "@/components/dashboard/shell"
import { requireRole } from "@/lib/session"

export default async function VendorLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await requireRole("vendor")
  return (
    <DashboardShell
      role="vendor"
      user={{
        name: user.name,
        email: user.email,
        image: user.image,
        role: user.role,
        subscriptionPlan: user.subscriptionPlan,
        subscriptionExpiresAt: user.subscriptionExpiresAt,
      }}
    >
      {children}
    </DashboardShell>
  )
}
