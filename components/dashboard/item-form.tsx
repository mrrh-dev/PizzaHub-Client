"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { ImagePlus, Loader2, X } from "lucide-react"
import { toast } from "sonner"
import { api, ApiError, errorMessage, uploadImage } from "@/lib/api"
import { CATEGORY_NAMES } from "@/lib/constants"
import type { MenuItem } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Field, Input, Select, Textarea } from "@/components/ui/input"

const MAX_IMAGES = 5

/** Create (no `item`) or edit (with `item`) a menu item. */
export function ItemForm({
  item,
  onSaved,
}: {
  item?: MenuItem
  onSaved?: () => void
}) {
  const router = useRouter()
  const [images, setImages] = useState<string[]>(item?.images ?? [])
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)

  async function addImages(files: FileList | null) {
    if (!files?.length) return
    const room = MAX_IMAGES - images.length
    if (room <= 0) return toast.error(`You can add up to ${MAX_IMAGES} images`)
    setUploading(true)
    try {
      const urls = await Promise.all(
        Array.from(files).slice(0, room).map(uploadImage)
      )
      setImages((prev) => [...prev, ...urls])
    } catch (e) {
      toast.error(errorMessage(e))
    } finally {
      setUploading(false)
    }
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!images.length)
      return toast.error("Upload at least one image of the item")
    const f = new FormData(e.currentTarget)
    const body = {
      itemName: f.get("itemName"),
      category: f.get("category"),
      description: f.get("description"),
      price: f.get("price"),
      location: f.get("location"),
      images,
    }
    setSaving(true)
    try {
      await api(item ? `/api/vendor/items/${item._id}` : "/api/vendor/items", {
        method: item ? "PATCH" : "POST",
        body,
      })
      toast.success(
        item
          ? "Item updated and sent for review"
          : "Item added. It will appear once an admin approves it."
      )
      if (item) onSaved?.()
      else router.push("/dashboard/vendor/items")
    } catch (err) {
      if (err instanceof ApiError && err.code === "PLAN_LIMIT") {
        toast.error(err.message, {
          action: {
            label: "Upgrade",
            onClick: () => router.push("/dashboard/vendor/subscription"),
          },
        })
      } else toast.error(errorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Item name" htmlFor="itemName">
          <Input
            id="itemName"
            name="itemName"
            defaultValue={item?.itemName}
            minLength={2}
            maxLength={80}
            required
          />
        </Field>
        <Field label="Category" htmlFor="category">
          <Select
            id="category"
            name="category"
            defaultValue={item?.category ?? ""}
            required
          >
            <option value="" disabled>
              Select a category
            </option>
            {CATEGORY_NAMES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </Select>
        </Field>
        <Field label="Price (USD)" htmlFor="price">
          <Input
            id="price"
            name="price"
            type="number"
            step="0.01"
            min="0.5"
            max="1000"
            defaultValue={item?.price}
            required
          />
        </Field>
        <Field label="Location (area / city)" htmlFor="location">
          <Input
            id="location"
            name="location"
            defaultValue={item?.location}
            minLength={2}
            maxLength={80}
            required
          />
        </Field>
      </div>
      <Field label="Description" htmlFor="description">
        <Textarea
          id="description"
          name="description"
          defaultValue={item?.description}
          minLength={10}
          maxLength={1000}
          required
        />
      </Field>

      <div>
        <p className="mb-1.5 text-sm font-medium">
          Images{" "}
          <span className="font-normal text-muted-foreground">
            (required, up to {MAX_IMAGES})
          </span>
        </p>
        <div className="flex flex-wrap gap-3">
          {images.map((src) => (
            <div
              key={src}
              className="relative size-24 overflow-hidden rounded-xl border border-border"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="size-full object-cover" />
              <button
                type="button"
                aria-label="Remove image"
                onClick={() => setImages(images.filter((i) => i !== src))}
                className="absolute top-1 right-1 grid size-6 cursor-pointer place-items-center rounded-full bg-black/70 text-white"
              >
                <X className="size-3.5" />
              </button>
            </div>
          ))}
          {images.length < MAX_IMAGES && (
            <label className="grid size-24 cursor-pointer place-items-center rounded-xl border border-dashed border-foreground/30 text-muted-foreground hover:border-primary hover:text-primary">
              {uploading ? (
                <Loader2 className="size-5 animate-spin" />
              ) : (
                <ImagePlus className="size-5" />
              )}
              <input
                type="file"
                accept="image/*"
                multiple
                className="sr-only"
                disabled={uploading}
                onChange={(e) => {
                  addImages(e.target.files)
                  e.target.value = ""
                }}
              />
              <span className="sr-only">Add images</span>
            </label>
          )}
        </div>
      </div>

      <Button type="submit" loading={saving} disabled={uploading}>
        {item ? "Save changes" : "Add menu item"}
      </Button>
    </form>
  )
}
