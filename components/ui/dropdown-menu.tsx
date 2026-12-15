"use client"

import * as Menu from "@radix-ui/react-dropdown-menu"
import { cn } from "@/lib/utils"

export const DropdownMenu = Menu.Root
export const DropdownMenuTrigger = Menu.Trigger

export function DropdownMenuContent({
  className,
  ...props
}: React.ComponentProps<typeof Menu.Content>) {
  return (
    <Menu.Portal>
      <Menu.Content
        align="end"
        sideOffset={8}
        className={cn(
          "z-50 min-w-52 rounded-xl border border-border bg-card p-1.5 shadow-xl",
          className
        )}
        {...props}
      />
    </Menu.Portal>
  )
}

export function DropdownMenuItem({
  className,
  ...props
}: React.ComponentProps<typeof Menu.Item>) {
  return (
    <Menu.Item
      className={cn(
        "flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm outline-none data-[highlighted]:bg-muted",
        className
      )}
      {...props}
    />
  )
}

export const DropdownMenuSeparator = () => (
  <Menu.Separator className="my-1.5 h-px bg-border" />
)
export const DropdownMenuLabel = Menu.Label
