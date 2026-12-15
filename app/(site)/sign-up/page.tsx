import { Suspense } from "react"
import { redirect } from "next/navigation"
import type { Metadata } from "next"
import { AuthShell } from "@/components/auth/auth-shell"
import { SignUpForm } from "@/components/auth/sign-up-form"
import { getSession } from "@/lib/session"

export const metadata: Metadata = { title: "Sign Up" }

export default async function SignUpPage() {
  if (await getSession()) redirect("/dashboard")
  return (
    <AuthShell
      title="Create your account"
      subtitle="Order from local shops, or list your own menu."
      footer={{
        text: "Already have an account?",
        href: "/sign-in",
        label: "Sign In",
      }}
    >
      <Suspense>
        <SignUpForm />
      </Suspense>
    </AuthShell>
  )
}
