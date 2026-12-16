import { redirect } from "next/navigation"
import { dashboardPath, requireUser } from "@/lib/session"

export default async function ProfileRedirect() {
  const user = await requireUser("/dashboard/profile")
  redirect(
    user.role === "admin"
      ? dashboardPath("admin")
      : `${dashboardPath(user.role)}/profile`
  )
}
