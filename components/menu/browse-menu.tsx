"use client"

import { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Search, X } from "lucide-react"
import { CATEGORY_NAMES } from "@/lib/constants"
import { publicGet } from "@/lib/public-api"
import type { MenuItem, Paged } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input, Select } from "@/components/ui/input"
import { EmptyState, ErrorState } from "@/components/states"
import { ItemCard, ItemCardSkeleton } from "./item-card"

export function BrowseMenu() {
  const router = useRouter()
  const params = useSearchParams()
  const query = params.toString()
  const [search, setSearch] = useState(params.get("q") ?? "")
  const [locations, setLocations] = useState<string[]>([])
  const [data, setData] = useState<{
    query: string
    result: Paged<MenuItem> | null
    error: string | null
  } | null>(null)
  const [retry, setRetry] = useState(0)

  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params.toString())
    if (value) next.set(key, value)
    else next.delete(key)
    if (key !== "page") next.delete("page")
    router.replace(`/menu${next.size ? `?${next}` : ""}`, { scroll: false })
  }

  // Debounce the search box into the URL.
  useEffect(() => {
    if (search === (params.get("q") ?? "")) return
    const id = setTimeout(() => set("q", search.trim()), 350)
    return () => clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search])

  useEffect(() => {
    publicGet<string[]>("/api/menu/locations")
      .then(setLocations)
      .catch(() => {})
  }, [])

  useEffect(() => {
    let cancelled = false
    publicGet<Paged<MenuItem>>(`/api/menu?${query}&limit=12`)
      .then((result) => {
        if (!cancelled) setData({ query, result, error: null })
      })
      .catch((e) => {
        if (!cancelled)
          setData({
            query,
            result: null,
            error: e instanceof Error ? e.message : "Could not load the menu",
          })
      })
    return () => {
      cancelled = true
    }
  }, [query, retry])

  const loading = data?.query !== query
  const result = data?.result ?? null
  const error = data?.error ?? null
  const reload = () => {
    setData(null)
    setRetry((n) => n + 1)
  }

  const page = Number(params.get("page") ?? 1)
  const filtered = ["q", "category", "location", "minPrice", "maxPrice"].some(
    (k) => params.get(k)
  )

  return (
    <div>
      <div className="grid gap-3 rounded-2xl border border-border bg-card p-4 md:grid-cols-2 lg:grid-cols-[2fr_1.2fr_1.2fr_1fr_1fr_1.3fr]">
        <div className="relative md:col-span-2 lg:col-span-1">
          <Search className="pointer-events-none absolute top-3.5 left-3.5 size-4 text-muted-foreground" />
          <Input
            aria-label="Search menu"
            placeholder="Search pizzas, shops, areas"
            className="pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select
          aria-label="Category"
          value={params.get("category") ?? ""}
          onChange={(e) => set("category", e.target.value)}
        >
          <option value="">All categories</option>
          {CATEGORY_NAMES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </Select>
        <Select
          aria-label="Location"
          value={params.get("location") ?? ""}
          onChange={(e) => set("location", e.target.value)}
        >
          <option value="">All locations</option>
          {locations.map((l) => (
            <option key={l}>{l}</option>
          ))}
        </Select>
        <Input
          aria-label="Minimum price"
          type="number"
          min={0}
          placeholder="Min $"
          defaultValue={params.get("minPrice") ?? ""}
          key={`min${params.get("minPrice")}`}
          onBlur={(e) => set("minPrice", e.target.value)}
        />
        <Input
          aria-label="Maximum price"
          type="number"
          min={0}
          placeholder="Max $"
          defaultValue={params.get("maxPrice") ?? ""}
          key={`max${params.get("maxPrice")}`}
          onBlur={(e) => set("maxPrice", e.target.value)}
        />
        <Select
          aria-label="Sort by"
          value={params.get("sort") ?? "newest"}
          onChange={(e) =>
            set("sort", e.target.value === "newest" ? "" : e.target.value)
          }
        >
          <option value="newest">Newest first</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
        </Select>
      </div>

      <div className="mt-4 flex min-h-8 items-center justify-between text-sm text-muted-foreground">
        <span>
          {result && !loading
            ? `${result.total} item${result.total === 1 ? "" : "s"}`
            : "\u00a0"}
        </span>
        {filtered && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSearch("")
              router.replace("/menu")
            }}
          >
            <X className="size-4" />
            Clear filters
          </Button>
        )}
      </div>

      <div className="mt-2">
        {error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }, (_, i) => (
              <ItemCardSkeleton key={i} />
            ))}
          </div>
        ) : result && result.items.length ? (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {result.items.map((i) => (
                <ItemCard key={i._id} item={i} />
              ))}
            </div>
            {result.pages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => set("page", String(page - 1))}
                >
                  Previous
                </Button>
                <span className="text-sm text-muted-foreground">
                  Page {result.page} of {result.pages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= result.pages}
                  onClick={() => set("page", String(page + 1))}
                >
                  Next
                </Button>
              </div>
            )}
          </>
        ) : (
          <EmptyState
            title="No pizzas match your search"
            text="Try a different word, or remove a filter."
          />
        )}
      </div>
    </div>
  )
}
