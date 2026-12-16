import { DashboardShell } from "@/components/dashboard/shell"
import { requireRole } from "@/lib/session"

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await requireRole("admin")
  return (
    <DashboardShell
      role="admin"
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
