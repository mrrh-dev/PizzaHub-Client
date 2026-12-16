import { redirect } from "next/navigation"
import { dashboardPath, requireUser } from "@/lib/session"

export default async function DashboardIndex() {
  redirect(dashboardPath((await requireUser("/dashboard")).role))
}
