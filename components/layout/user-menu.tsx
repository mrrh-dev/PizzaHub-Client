"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { LayoutDashboard, LogOut, Sparkles, UserCog } from "lucide-react"
import { toast } from "sonner"
import { authClient } from "@/lib/auth-client"
import { clearToken } from "@/lib/api"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export function Avatar({
  name,
  image,
  className = "size-9",
}: {
  name: string
  image?: string | null
  className?: string
}) {
  if (image)
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={image}
        alt={name}
        className={`${className} rounded-full object-cover`}
      />
    )
  return (
    <span
      className={`${className} grid shrink-0 place-items-center rounded-full bg-primary/20 text-sm font-semibold text-primary`}
    >
      {name.slice(0, 1).toUpperCase()}
    </span>
  )
}

export function UserMenu({
  user,
  overHero = false,
}: {
  user: {
    name: string
    email: string
    image?: string | null
    role?: string
    subscriptionPlan?: string | null
    subscriptionExpiresAt?: string | Date | null
  }
  /** Navbar is floating over the crimson hero: keep the badge gold instead of crimson-on-crimson. */
  overHero?: boolean
}) {
  const router = useRouter()
  const premium =
    user.role === "vendor" &&
    user.subscriptionPlan === "premium" &&
    !!user.subscriptionExpiresAt &&
    new Date(user.subscriptionExpiresAt) > new Date()

  async function logout() {
    await authClient.signOut()
    clearToken()
    toast.success("You have been signed out")
    router.push("/")
    router.refresh()
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="flex cursor-pointer items-center gap-2 rounded-full p-1 pr-3 hover:bg-foreground/8"
        aria-label="Open profile menu"
      >
        <Avatar name={user.name} image={user.image} />
        <span className="hidden max-w-28 truncate text-sm font-medium sm:block">
          {user.name}
        </span>
        {premium && (
          <Badge
            tone="primary"
            className={
              overHero
                ? "hidden bg-gold/20 text-gold sm:inline-flex dark:bg-primary/15 dark:text-primary"
                : "hidden sm:inline-flex"
            }
          >
            <Sparkles className="size-3" />
            Premium
          </Badge>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <div className="px-3 py-2">
          <p className="truncate text-sm font-semibold">{user.name}</p>
          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/dashboard">
            <LayoutDashboard className="size-4" />
            Dashboard
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/dashboard/profile">
            <UserCog className="size-4" />
            Profile settings
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={logout} className="text-danger">
          <LogOut className="size-4" />
          Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
