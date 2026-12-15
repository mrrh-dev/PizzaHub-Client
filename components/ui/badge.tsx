import { cn } from "@/lib/utils"

const tones = {
  neutral: "bg-muted text-muted-foreground",
  primary: "bg-primary/15 text-primary",
  success: "bg-success/15 text-success",
  warning: "bg-warning/15 text-warning",
  danger: "bg-danger/15 text-danger",
}

export function Badge({
  tone = "neutral",
  className,
  ...props
}: React.ComponentProps<"span"> & { tone?: keyof typeof tones }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold capitalize",
        tones[tone],
        className
      )}
      {...props}
    />
  )
}

const statusTone: Record<string, keyof typeof tones> = {
  pending: "warning",
  accepted: "success",
  approved: "success",
  paid: "success",
  rejected: "danger",
  cancelled: "neutral",
  inactive: "neutral",
  failed: "danger",
}

export const StatusBadge = ({ status }: { status: string }) => (
  <Badge tone={statusTone[status] ?? "neutral"}>{status}</Badge>
)
