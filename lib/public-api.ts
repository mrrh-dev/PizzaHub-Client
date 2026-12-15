import { API_URL } from "./constants"

/** Unauthenticated GET against the Express API. Works on the server and in the browser. */
export async function publicGet<T>(
  path: string,
  init?: RequestInit
): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, init)
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error ?? "Request failed")
  return data as T
}
