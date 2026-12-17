import "server-only"
import { cache } from "react"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { auth } from "./auth"
import type { Role } from "./types"

export const getSession = cache(async () =>
  auth.api.getSession({ headers: await headers() })
)

const ROLES: Role[] = ["vendor", "customer", "admin"]

/** Older accounts may not have a role persisted yet, so fall back to the public sign-up default. */
export const normalizeRole = (role: unknown): Role =>
  ROLES.includes(role as Role) ? (role as Role) : "customer"

/** Returns the signed-in user or redirects to Sign In (keeping the page to come back to). */
export async function requireUser(returnTo?: string) {
  const session = await getSession()
  if (!session)
    redirect(
      `/sign-in${returnTo ? `?redirect=${encodeURIComponent(returnTo)}` : ""}`
    )
  return { ...session.user, role: normalizeRole(session.user.role) }
}

export const dashboardPath = (role: string) =>
  `/dashboard/${role || "customer"}`

/** Only the given role may continue. Anyone else is sent to their own dashboard. */
export async function requireRole(role: Role) {
  const user = await requireUser(dashboardPath(role))
  if (user.role !== role) redirect(dashboardPath(user.role))
  return user
}
