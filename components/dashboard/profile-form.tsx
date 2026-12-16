"use client"

import { useState } from "react"
import { toast } from "sonner"
import { authClient } from "@/lib/auth-client"
import { api, errorMessage, uploadImage } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Field, Input } from "@/components/ui/input"
import { Avatar } from "@/components/layout/user-menu"

interface Profile {
  name: string
  email: string
  image: string | null
  role: string
  businessName: string | null
}

/** Name, photo and (for vendors) business name. Role and plan can never be edited here. */
export function ProfileForm({ profile }: { profile: Profile }) {
  const [image, setImage] = useState(profile.image)
  const [name, setName] = useState(profile.name)
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const { refetch } = authClient.useSession()

  async function choosePhoto(file?: File) {
    if (!file) return
    setUploading(true)
    try {
      setImage(await uploadImage(file))
    } catch (e) {
      toast.error(errorMessage(e))
    } finally {
      setUploading(false)
    }
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    setSaving(true)
    try {
      await api("/api/me", {
        method: "PATCH",
        body: {
          name: f.get("name"),
          image,
          ...(profile.role === "vendor" && {
            businessName: f.get("businessName"),
          }),
        },
      })
      await refetch()
      toast.success("Profile updated")
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card className="max-w-2xl p-6 sm:p-8">
      <div className="mb-6 flex items-center gap-4">
        <Avatar name={name} image={image} className="size-20 text-2xl" />
        <div>
          <label className="inline-flex h-9 cursor-pointer items-center rounded-full bg-muted px-4 text-xs font-semibold hover:bg-muted/70">
            {uploading ? "Uploading…" : "Change photo"}
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              disabled={uploading}
              onChange={(e) => choosePhoto(e.target.files?.[0])}
            />
          </label>
          {image && (
            <button
              type="button"
              onClick={() => setImage(null)}
              className="ml-2 cursor-pointer text-xs text-muted-foreground hover:text-danger"
            >
              Remove
            </button>
          )}
          <p className="mt-2 text-xs text-muted-foreground">
            Optional. JPG or PNG up to 4 MB.
          </p>
        </div>
      </div>
      <form onSubmit={submit} className="space-y-5">
        <Field label="Full name" htmlFor="name">
          <Input
            id="name"
            name="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            minLength={2}
            maxLength={60}
            required
          />
        </Field>
        <Field
          label="Email"
          htmlFor="email"
          hint="Your email and role cannot be changed here."
        >
          <Input id="email" value={profile.email} disabled />
        </Field>
        {profile.role === "vendor" && (
          <Field label="Restaurant name" htmlFor="businessName">
            <Input
              id="businessName"
              name="businessName"
              defaultValue={profile.businessName ?? ""}
              minLength={2}
              maxLength={80}
              placeholder="Shown to customers"
            />
          </Field>
        )}
        <Button type="submit" loading={saving} disabled={uploading}>
          Save changes
        </Button>
      </form>
    </Card>
  )
}
