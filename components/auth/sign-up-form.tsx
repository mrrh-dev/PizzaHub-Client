"use client"

import { useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { toast } from "sonner"
import { ChefHat, ShoppingBag } from "lucide-react"
import { authClient } from "@/lib/auth-client"
import { api, clearToken, errorMessage, uploadImage } from "@/lib/api"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Field, Input } from "@/components/ui/input"
import { Divider, GoogleIcon, safeRedirect } from "./auth-shell"

type SignUpRole = "customer" | "vendor"
const ROLES = [
  {
    value: "customer" as const,
    label: "Customer",
    hint: "Order pizza",
    icon: ShoppingBag,
  },
  {
    value: "vendor" as const,
    label: "Vendor",
    hint: "Run a restaurant",
    icon: ChefHat,
  },
]

const PASSWORD_RULE = /^(?=.*[a-z])(?=.*[A-Z]).{6,}$/

export function SignUpForm() {
  const router = useRouter()
  const params = useSearchParams()
  const redirect = safeRedirect(params.get("redirect"))
  const [role, setRole] = useState<SignUpRole>(
    params.get("role") === "vendor" ? "vendor" : "customer"
  )
  const [loading, setLoading] = useState(false)

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const password = String(form.get("password"))
    const photo = form.get("photo")
    if (!PASSWORD_RULE.test(password))
      return toast.error(
        "Password needs 6+ characters with an uppercase and a lowercase letter"
      )

    setLoading(true)
    const { error } = await authClient.signUp.email({
      name: String(form.get("name")),
      email: String(form.get("email")),
      password,
      role,
    })
    if (error) {
      setLoading(false)
      return toast.error(error.message ?? "Could not create your account")
    }
    clearToken()
    // The profile photo is optional: a failed upload must not block a successful sign-up.
    if (photo instanceof File && photo.size > 0) {
      try {
        await api("/api/me", {
          method: "PATCH",
          body: { image: await uploadImage(photo) },
        })
      } catch (err) {
        toast.warning(
          `Account created, but the photo was not saved: ${errorMessage(err)}`
        )
      }
    }
    setLoading(false)
    toast.success("Account created. Welcome to PizzaHub!")
    router.push(redirect)
    router.refresh()
  }

  async function google() {
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: redirect,
      newUserCallbackURL: redirect,
      additionalData: { role },
    })
    if (error) toast.error(error.message ?? "Google sign-up failed")
  }

  return (
    <>
      <fieldset className="mb-5">
        <legend className="mb-1.5 text-sm font-medium">I am joining as</legend>
        <div className="grid grid-cols-2 gap-3">
          {ROLES.map(({ value, label, hint, icon: Icon }) => (
            <button
              key={value}
              type="button"
              onClick={() => setRole(value)}
              aria-pressed={role === value}
              className={cn(
                "cursor-pointer rounded-xl border p-3 text-left transition-colors",
                role === value
                  ? "border-primary bg-primary/10"
                  : "border-border hover:border-foreground/30"
              )}
            >
              <Icon
                className={cn(
                  "size-5",
                  role === value ? "text-primary" : "text-muted-foreground"
                )}
              />
              <span className="mt-2 block text-sm font-semibold">{label}</span>
              <span className="block text-xs text-muted-foreground">
                {hint}
              </span>
            </button>
          ))}
        </div>
      </fieldset>

      <form onSubmit={submit} className="space-y-4">
        <Field label="Full name" htmlFor="name">
          <Input
            id="name"
            name="name"
            autoComplete="name"
            minLength={2}
            required
          />
        </Field>
        <Field label="Email" htmlFor="email">
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
          />
        </Field>
        <Field
          label="Password"
          htmlFor="password"
          hint="At least 6 characters, with an uppercase and a lowercase letter."
        >
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={6}
            required
          />
        </Field>
        <Field label="Profile photo (optional)" htmlFor="photo">
          <Input
            id="photo"
            name="photo"
            type="file"
            accept="image/*"
            className="py-2.5 file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-muted file:px-3 file:py-1 file:text-xs file:font-semibold"
          />
        </Field>
        <Button type="submit" loading={loading} className="w-full">
          Create account
        </Button>
      </form>
      <Divider />
      <Button variant="outline" className="w-full" onClick={google}>
        <GoogleIcon />
        Sign up with Google as {role}
      </Button>
    </>
  )
}
