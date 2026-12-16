import { DashboardShell } from "@/components/dashboard/shell"
import { requireRole } from "@/lib/session"

export default async function CustomerLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await requireRole("customer")
  return (
    <DashboardShell
      role="customer"
      user={{
        name: user.name,
        email: user.email,
        image: user.image,
        role: user.role,
      }}
    >
      {children}
    </DashboardShell>
  )
}
