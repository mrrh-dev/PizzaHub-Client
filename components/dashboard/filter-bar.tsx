"use client"

import { useEffect, useState } from "react"
import { Search } from "lucide-react"
import { Input, Select } from "@/components/ui/input"

/** Debounced search box plus one select filter. */
export function FilterBar({
  onChange,
  filterLabel,
  options,
  placeholder,
}: {
  onChange: (q: string, filter: string) => void
  filterLabel: string
  options: string[]
  placeholder: string
}) {
  const [q, setQ] = useState("")
  const [filter, setFilter] = useState("")
  useEffect(() => {
    const id = setTimeout(() => onChange(q.trim(), filter), 300)
    return () => clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, filter])

  return (
    <div className="mb-5 grid gap-3 sm:grid-cols-[1fr_14rem]">
      <div className="relative">
        <Search className="pointer-events-none absolute top-3.5 left-3.5 size-4 text-muted-foreground" />
        <Input
          aria-label="Search"
          placeholder={placeholder}
          className="pl-10"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>
      <Select
        aria-label={filterLabel}
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
      >
        <option value="">{filterLabel}</option>
        {options.map((o) => (
          <option key={o} value={o} className="capitalize">
            {o}
          </option>
        ))}
      </Select>
    </div>
  )
}
