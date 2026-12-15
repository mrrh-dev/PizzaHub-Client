import { ShieldAlert } from "lucide-react"

export function BlockedNotice() {
  return (
    <div className="container-page grid min-h-[60vh] place-items-center py-16 text-center">
      <div className="max-w-md">
        <ShieldAlert className="mx-auto size-12 text-danger" />
        <h1 className="mt-4 text-3xl">Your account is blocked</h1>
        <p className="mt-3 text-muted-foreground">
          An administrator has restricted this account, so protected features
          are unavailable. Contact hello@pizzahub.dev if you think this is a
          mistake.
        </p>
      </div>
    </div>
  )
}
