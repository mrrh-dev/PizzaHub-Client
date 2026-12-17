import Link from "next/link"
import { Mail, MapPin, Phone } from "lucide-react"
import { Logo } from "./logo"

const XIcon = () => (
  <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden>
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
  </svg>
)
const Facebook = () => (
  <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden>
    <path d="M13.5 22v-8.2h2.8l.5-3.3h-3.3V8.4c0-.9.4-1.7 1.8-1.7h1.6V3.9S15.6 3.7 14.4 3.7c-2.6 0-4.2 1.5-4.2 4.3v2.5H7.5v3.3h2.7V22h3.3Z" />
  </svg>
)
const Instagram = () => (
  <svg
    viewBox="0 0 24 24"
    className="size-4"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    aria-hidden
  >
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
  </svg>
)

const social = [
  { label: "X", href: "https://x.com", icon: <XIcon /> },
  { label: "Facebook", href: "https://facebook.com", icon: <Facebook /> },
  { label: "Instagram", href: "https://instagram.com", icon: <Instagram /> },
]

export function Footer() {
  return (
    <footer className="mt-24 border-t border-[#f8efe4]/10 bg-[#221914] text-[#f8efe4] dark:border-border dark:bg-card/60 dark:text-foreground">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#f8efe4]/70 dark:text-muted-foreground">
            Local pizza shops, one place to order. Browse menus, choose a
            delivery date and track every order.
          </p>
        </div>
        <FooterColumn
          title="Explore"
          links={[
            ["Home", "/"],
            ["Browse Menu", "/menu"],
            ["Sign In", "/sign-in"],
            ["Sign Up", "/sign-up"],
          ]}
        />
        <FooterColumn
          title="For restaurants"
          links={[
            ["Become a vendor", "/sign-up"],
            ["Vendor dashboard", "/dashboard"],
          ]}
        />
        <div>
          <h3 className="font-display text-lg text-[#fff8ef] dark:text-foreground">
            Contact
          </h3>
          <ul className="mt-4 space-y-3 text-sm text-[#f8efe4]/70 dark:text-muted-foreground">
            <li className="flex items-center gap-2">
              <Mail className="size-4 text-primary" />
              hello@pizzahub.dev
            </li>
            <li className="flex items-center gap-2">
              <Phone className="size-4 text-primary" />
              +880 1700 000000
            </li>
            <li className="flex items-center gap-2">
              <MapPin className="size-4 text-primary" />
              Dhaka, Bangladesh
            </li>
          </ul>
          <div className="mt-5 flex gap-2">
            {social.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noreferrer"
                aria-label={s.label}
                className="grid size-9 place-items-center rounded-full border border-[#f8efe4]/25 bg-transparent text-[#f8efe4]/80 shadow-none transition-colors hover:border-[#f8efe4]/60 hover:text-white dark:border-border dark:bg-transparent dark:text-foreground dark:shadow-none dark:hover:border-primary dark:hover:bg-transparent dark:hover:text-primary"
              >
                {s.icon}
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className="border-t border-[#f8efe4]/10 py-5 text-center text-xs text-[#f8efe4]/55 dark:border-border dark:text-muted-foreground">
        © {new Date().getFullYear()} PizzaHub. All rights reserved.
      </div>
    </footer>
  )
}

function FooterColumn({
  title,
  links,
}: {
  title: string
  links: [string, string][]
}) {
  return (
    <div>
      <h3 className="font-display text-lg text-[#fff8ef] dark:text-foreground">
        {title}
      </h3>
      <ul className="mt-4 space-y-3 text-sm text-[#f8efe4]/70 dark:text-muted-foreground">
        {links.map(([label, href]) => (
          <li key={label}>
            <Link
              href={href}
              className="transition-colors hover:text-white dark:hover:text-primary"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
