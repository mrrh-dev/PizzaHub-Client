"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  BarChart3,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  Menu,
  PlusCircle,
  ReceiptText,
  ShoppingBag,
  UserCog,
  Users,
  UtensilsCrossed,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Logo } from "@/components/layout/logo"
import { ThemeToggle } from "@/components/layout/theme-toggle"
import { UserMenu } from "@/components/layout/user-menu"

type NavItem = {
  href: string
  label: string
  icon: React.ElementType
  exact?: boolean
}

const NAV: Record<string, NavItem[]> = {
  vendor: [
    {
      href: "/dashboard/vendor",
      label: "Overview",
      icon: LayoutDashboard,
      exact: true,
    },
    {
      href: "/dashboard/vendor/items",
      label: "My Menu Items",
      icon: UtensilsCrossed,
    },
    {
      href: "/dashboard/vendor/items/new",
      label: "Add Menu Item",
      icon: PlusCircle,
    },
    {
      href: "/dashboard/vendor/orders",
      label: "Customer Orders",
      icon: ClipboardList,
    },
    {
      href: "/dashboard/vendor/subscription",
      label: "Subscription",
      icon: CreditCard,
    },
    {
      href: "/dashboard/vendor/profile",
      label: "Profile Settings",
      icon: UserCog,
    },
  ],
  customer: [
    {
      href: "/dashboard/customer",
      label: "Overview",
      icon: LayoutDashboard,
      exact: true,
    },
    {
      href: "/dashboard/customer/orders",
      label: "My Orders",
      icon: ShoppingBag,
    },
    {
      href: "/dashboard/customer/profile",
      label: "Profile Settings",
      icon: UserCog,
    },
  ],
  admin: [
    {
      href: "/dashboard/admin",
      label: "Overview",
      icon: BarChart3,
      exact: true,
    },
    { href: "/dashboard/admin/users", label: "Manage Users", icon: Users },
    {
      href: "/dashboard/admin/menu-items",
      label: "Manage Menu Items",
      icon: UtensilsCrossed,
    },
    {
      href: "/dashboard/admin/transactions",
      label: "Transactions",
      icon: ReceiptText,
    },
  ],
}

export function DashboardShell({
  role,
  user,
  children,
}: {
  role: string
  user: {
    name: string
    email: string
    image?: string | null
    role: string
    subscriptionPlan?: string | null
    subscriptionExpiresAt?: string | Date | null
  }
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const items = NAV[role] ?? []
  // The most specific matching link wins, so "My Menu Items" is not highlighted on "Add Menu Item".
  const activeHref = items
    .filter((i) =>
      i.exact ? pathname === i.href : pathname.startsWith(i.href)
    )
    .sort((a, b) => b.href.length - a.href.length)[0]?.href

  const sidebar = (
    <nav
      className="flex flex-1 flex-col gap-1 p-4"
      aria-label="Dashboard"
      onClick={() => setOpen(false)}
    >
      {items.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          aria-current={href === activeHref ? "page" : undefined}
          className={cn(
            "flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors",
            href === activeHref
              ? "bg-primary text-primary-foreground"
              : "text-foreground/75 hover:bg-muted"
          )}
        >
          <Icon className="size-4" />
          {label}
        </Link>
      ))}
    </nav>
  )

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[17rem_1fr]">
      <aside className="sticky top-0 hidden h-screen flex-col border-r border-border bg-card lg:flex">
        <div className="flex h-16 items-center px-6">
          <Logo />
        </div>
        {sidebar}
        <p className="p-5 text-xs text-muted-foreground capitalize">
          {role} dashboard
        </p>
      </aside>

      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-card shadow-2xl transition-transform lg:hidden",
          open ? "translate-x-0" : "-translate-x-full"
        )}
        aria-hidden={!open}
      >
        <div className="flex h-16 items-center justify-between px-6">
          <Logo />
          <Button
            variant="ghost"
            size="icon"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
          >
            <X className="size-5" />
          </Button>
        </div>
        {sidebar}
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/85 px-4 backdrop-blur sm:px-8">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            aria-label="Open menu"
            onClick={() => setOpen(true)}
          >
            <Menu className="size-5" />
          </Button>
          <Link
            href="/"
            className="hidden text-sm text-muted-foreground hover:text-primary lg:block"
          >
            ← Back to site
          </Link>
          <div className="flex items-center gap-1.5">
            <ThemeToggle />
            <UserMenu user={user} />
          </div>
        </header>
        <main className="p-4 sm:p-8">{children}</main>
      </div>
    </div>
  )
}
