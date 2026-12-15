import { Suspense } from "react"
import { redirect } from "next/navigation"
import type { Metadata } from "next"
import { AuthShell } from "@/components/auth/auth-shell"
import { SignInForm } from "@/components/auth/sign-in-form"
import { getSession } from "@/lib/session"

export const metadata: Metadata = { title: "Sign In" }

export default async function SignInPage() {
  if (await getSession()) redirect("/dashboard")
  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to order, or to manage your restaurant."
      footer={{
        text: "New to PizzaHub?",
        href: "/sign-up",
        label: "Create an account",
      }}
    >
      <Suspense>
        <SignInForm />
      </Suspense>
    </AuthShell>
  )
}
