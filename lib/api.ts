"use client"

import { authClient } from "./auth-client"
import { API_URL } from "./constants"

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public code?: string
  ) {
    super(message)
  }
}

let cached: { token: string; exp: number } | null = null

/** Call after sign-in / sign-out so a stale token is never reused for another account. */
export const clearToken = () => {
  cached = null
}

async function getToken(force = false) {
  if (!force && cached && cached.exp - Date.now() > 30_000) return cached.token
  const { data } = await authClient.token()
  if (!data?.token) throw new ApiError(401, "Please sign in to continue")
  const payload = JSON.parse(
    atob(data.token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))
  )
  cached = { token: data.token, exp: payload.exp * 1000 }
  return data.token
}

type Options = { method?: string; body?: unknown }

async function send(
  path: string,
  { method = "GET", body }: Options,
  token: string
) {
  try {
    return await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(body !== undefined && { "Content-Type": "application/json" }),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(15_000),
    })
  } catch {
    throw new ApiError(
      0,
      "Could not reach the server. Check your connection and try again."
    )
  }
}

export async function api<T>(path: string, options: Options = {}): Promise<T> {
  let res = await send(path, options, await getToken())
  if (res.status === 401) res = await send(path, options, await getToken(true)) // token may have just expired
  const data = await res.json().catch(() => ({}))
  if (!res.ok)
    throw new ApiError(res.status, data.error ?? "Request failed", data.code)
  return data as T
}

/** Uploads one image through our own route (the ImgBB key stays on the server). */
export async function uploadImage(file: File): Promise<string> {
  if (!file.type.startsWith("image/"))
    throw new ApiError(400, "Please choose an image file")
  if (file.size > 4 * 1024 * 1024)
    throw new ApiError(400, "Images must be 4 MB or smaller")
  const form = new FormData()
  form.append("image", file)
  const res = await fetch("/api/upload", { method: "POST", body: form })
  const data = await res.json().catch(() => ({}))
  if (!res.ok)
    throw new ApiError(res.status, data.error ?? "Image upload failed")
  return data.url as string
}

export const errorMessage = (e: unknown) =>
  e instanceof Error ? e.message : "Something went wrong"
