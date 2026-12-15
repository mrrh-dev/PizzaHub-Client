"use client"

import { useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { toast } from "sonner"
import { authClient } from "@/lib/auth-client"
import { clearToken } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Field, Input } from "@/components/ui/input"
import { Divider, GoogleIcon, safeRedirect } from "./auth-shell"

export function SignInForm() {
  const router = useRouter()
  const redirect = safeRedirect(useSearchParams().get("redirect"))
  const [loading, setLoading] = useState(false)

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    setLoading(true)
    const { error } = await authClient.signIn.email({
      email: String(form.get("email")),
      password: String(form.get("password")),
    })
    setLoading(false)
    if (error) return toast.error(error.message ?? "Invalid email or password")
    clearToken()
    toast.success("Welcome back!")
    router.push(redirect)
    router.refresh()
  }

  async function google() {
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: redirect,
      newUserCallbackURL: redirect,
    })
    if (error) toast.error(error.message ?? "Google sign-in failed")
  }

  return (
    <>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Email" htmlFor="email">
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
          />
        </Field>
        <Field label="Password" htmlFor="password">
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
        </Field>
        <Button type="submit" loading={loading} className="w-full">
          Sign In
        </Button>
      </form>
      <Divider />
      <Button variant="outline" className="w-full" onClick={google}>
        <GoogleIcon />
        Continue with Google
      </Button>
    </>
  )
}
