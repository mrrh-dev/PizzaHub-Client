"use client"

import { useCallback, useEffect, useState } from "react"
import { api, errorMessage } from "./api"

/** Fetches `path` with the user's JWT. Pass `null` to skip. Re-runs when `path` changes or `reload` is called. */
export function useApi<T>(path: string | null) {
  const [state, setState] = useState<{
    key: string | null
    data: T | null
    error: string | null
  }>({ key: null, data: null, error: null })
  const [retry, setRetry] = useState(0)

  const key = path === null ? null : `${path}|${retry}`

  useEffect(() => {
    if (path === null) return
    let cancelled = false
    const currentKey = `${path}|${retry}`
    api<T>(path)
      .then((data) => {
        if (!cancelled) setState({ key: currentKey, data, error: null })
      })
      .catch((e) => {
        if (!cancelled)
          setState({ key: currentKey, data: null, error: errorMessage(e) })
      })
    return () => {
      cancelled = true
    }
  }, [path, retry])

  const reload = useCallback(async () => {
    setRetry((n) => n + 1)
  }, [])

  return {
    data: state.data,
    error: state.error,
    loading: key !== null && state.key !== key,
    reload,
  }
}
