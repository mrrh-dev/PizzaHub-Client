"use client"

import { useSyncExternalStore } from "react"

const subscribe = () => () => {}

/** False during SSR and initial hydration, true on the client after mount. */
export function useMounted() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  )
}
