import { AlertTriangle, Inbox } from "lucide-react"
import { Button } from "@/components/ui/button"

export function ErrorState({
  message,
  onRetry,
}: {
  message: string
  onRetry?: () => void
}) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-danger/30 bg-danger/5 p-10 text-center"
    >
      <AlertTriangle className="mx-auto size-8 text-danger" />
      <p className="mt-3 font-medium">{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-4" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  )
}

export function EmptyState({
  title,
  text,
  action,
}: {
  title: string
  text?: string
  action?: React.ReactNode
}) {
  return (
    <div className="rounded-2xl border border-dashed border-border p-12 text-center">
      <Inbox className="mx-auto size-8 text-muted-foreground" />
      <p className="mt-3 font-display text-xl">{title}</p>
      {text && (
        <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
          {text}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
