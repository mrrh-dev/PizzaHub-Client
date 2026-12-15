"use client"

import { useCallback, useEffect, useState } from "react"
import { api, errorMessage } from "./api"

/** Fetches `path` with the user's JWT. Pass `null` to skip. Re-runs when `path` changes. */
export function useApi<T>(path: string | null) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(path !== null)

  const load = useCallback(async () => {
    if (path === null) return
    try {
      setData(await api<T>(path))
      setError(null)
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setLoading(false)
    }
  }, [path])

  useEffect(() => {
    setLoading(true)
    load()
  }, [load])

  return { data, error, loading, reload: load }
}
