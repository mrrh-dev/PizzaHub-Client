"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, X } from "lucide-react"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Logo } from "./logo"
import { OrderBadge } from "./order-badge"
import { ThemeToggle } from "./theme-toggle"
import { UserMenu } from "./user-menu"

const roleLink: Record<string, { href: string; label: string }> = {
  vendor: { href: "/dashboard/vendor/items", label: "My Menu Items" },
  customer: { href: "/dashboard/customer/orders", label: "My Orders" },
  admin: { href: "/dashboard/admin/users", label: "Manage Users" },
}

export function Navbar() {
  const { data: session, isPending } = authClient.useSession()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const user = session?.user

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  // On the homepage the navbar floats transparently over the hero until the page scrolls.
  const overHero = pathname === "/" && !scrolled && !open

  const links = [
    { href: "/", label: "Home" },
    { href: "/menu", label: "Browse Menu" },
  ]
  if (user && roleLink[user.role]) links.push(roleLink[user.role])

  const linkClass = (href: string) => {
    const active = href === "/" ? pathname === "/" : pathname.startsWith(href)
    return cn(
      "relative rounded-full px-4 py-2 text-sm font-medium transition-colors",
      // little underline marks the current page (the dark glass pill has its own highlight instead)
      active &&
        "after:absolute after:inset-x-4 after:bottom-1 after:h-0.5 after:rounded-full after:bg-current dark:after:hidden",
      overHero
        ? cn(
            "hover:text-gold dark:hover:text-[#F59E0B]",
            active
              ? "text-white dark:text-[#F59E0B]"
              : "text-white/85 dark:text-foreground/80"
          )
        : cn(
            "hover:text-primary dark:hover:text-[#F59E0B]",
            active ? "text-primary dark:text-[#F59E0B]" : "text-foreground/80"
          )
    )
  }

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b transition-colors duration-300",
        overHero
          ? "border-transparent bg-transparent"
          : "border-border/60 bg-background/85 backdrop-blur"
      )}
    >
      <div className="container-page flex h-16 items-center justify-between gap-4 md:grid md:grid-cols-[1fr_auto_1fr]">
        <Logo className="justify-self-start" overHero={overHero} />

        {/* Centre links: plain white over the crimson hero, a glass pill in dark mode */}
        <nav
          className="hidden items-center gap-1 rounded-full p-1 md:flex dark:border dark:border-white/20 dark:bg-white/5 dark:backdrop-blur-md"
          aria-label="Main"
        >
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={linkClass(l.href)}>
              {l.label}
            </Link>
          ))}
        </nav>

        {/* Over the crimson hero (light mode) everything here turns white */}
        <div
          className={cn(
            "flex items-center gap-1.5 justify-self-end",
            overHero && "text-white dark:text-foreground"
          )}
        >
          <ThemeToggle
            className={
              overHero
                ? "hover:bg-white/15 dark:hover:bg-foreground/8"
                : undefined
            }
          />
          {user?.role === "customer" && <OrderBadge overHero={overHero} />}
          {isPending ? (
            <div className="size-9 animate-pulse rounded-full bg-muted" />
          ) : user ? (
            <UserMenu user={user} overHero={overHero} />
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Button
                asChild
                variant="ghost"
                size="sm"
                className={
                  overHero
                    ? "hover:bg-white/15 dark:hover:bg-foreground/8"
                    : undefined
                }
              >
                <Link href="/sign-in">Sign In</Link>
              </Button>
              <Button
                asChild
                size="sm"
                className={
                  overHero
                    ? "bg-gold text-[#1E1E1E] shadow-[0_8px_18px_-8px_rgba(0,0,0,0.45)] hover:bg-[#FACC15] hover:brightness-100 dark:bg-[#F59E0B] dark:text-[#1c1410] dark:shadow-none dark:hover:bg-[#F59E0B]/90"
                    : "fill-[#c8281e]"
                }
              >
                <Link href="/sign-up">Sign Up</Link>
              </Button>
            </div>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-label="Toggle menu"
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </Button>
        </div>
      </div>
      {open && (
        <nav
          className="container-page flex flex-col gap-1 border-t border-border/60 py-3 md:hidden"
          aria-label="Mobile"
          onClick={() => setOpen(false)}
        >
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={linkClass(l.href)}>
              {l.label}
            </Link>
          ))}
          {!user && !isPending && (
            <div className="mt-2 flex gap-2 sm:hidden">
              <Button asChild variant="outline" className="flex-1">
                <Link href="/sign-in">Sign In</Link>
              </Button>
              <Button asChild className="flex-1">
                <Link href="/sign-up">Sign Up</Link>
              </Button>
            </div>
          )}
        </nav>
      )}
    </header>
  )
}
