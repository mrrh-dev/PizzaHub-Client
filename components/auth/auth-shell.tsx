import Link from "next/link"

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string
  subtitle: string
  children: React.ReactNode
  footer: { text: string; href: string; label: string }
}) {
  return (
    <div className="container-page grid min-h-[75vh] place-items-center py-12">
      <div className="w-full max-w-md rounded-3xl border border-border bg-card p-7 sm:p-9">
        <h1 className="text-3xl">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
        <div className="mt-7">{children}</div>
        <p className="mt-7 text-center text-sm text-muted-foreground">
          {footer.text}{" "}
          <Link
            href={footer.href}
            className="font-semibold text-primary hover:underline"
          >
            {footer.label}
          </Link>
        </p>
      </div>
    </div>
  )
}

export const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" className="size-4" aria-hidden>
    <path
      fill="#EA4335"
      d="M12 10.2v3.9h5.5c-.2 1.3-1.6 3.9-5.5 3.9a6.1 6.1 0 0 1 0-12.2c2 0 3.3.9 4.1 1.6l2.8-2.7A9.7 9.7 0 0 0 12 2.3a9.7 9.7 0 1 0 0 19.4c5.6 0 9.3-3.9 9.3-9.5 0-.6-.1-1.1-.2-2H12Z"
    />
  </svg>
)

export const Divider = () => (
  <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
    <span className="h-px flex-1 bg-border" />
    or
    <span className="h-px flex-1 bg-border" />
  </div>
)

/** Only allow same-site paths as post-login destinations. */
export const safeRedirect = (value: string | null) =>
  value && value.startsWith("/") && !value.startsWith("//")
    ? value
    : "/dashboard"
