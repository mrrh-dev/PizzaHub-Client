import { NextResponse } from "next/server"
import { getSession } from "@/lib/session"

const MAX_BYTES = 4 * 1024 * 1024

export async function POST(request: Request) {
  const session = await getSession()
  if (!session)
    return NextResponse.json(
      { error: "Please sign in to upload images" },
      { status: 401 }
    )
  if (session.user.isBlocked)
    return NextResponse.json(
      { error: "Your account is blocked" },
      { status: 403 }
    )

  const key = process.env.IMGBB_API_KEY
  if (!key)
    return NextResponse.json(
      { error: "Image uploads are not configured" },
      { status: 500 }
    )

  const file = (await request.formData()).get("image")
  if (!(file instanceof File) || !file.type.startsWith("image/")) {
    return NextResponse.json(
      { error: "Please choose an image file" },
      { status: 400 }
    )
  }
  if (file.size > MAX_BYTES)
    return NextResponse.json(
      { error: "Images must be 4 MB or smaller" },
      { status: 400 }
    )

  const body = new FormData()
  body.append("image", file)
  const res = await fetch(`https://api.imgbb.com/1/upload?key=${key}`, {
    method: "POST",
    body,
  })
  const json = await res.json().catch(() => null)
  if (!res.ok || !json?.data?.url)
    return NextResponse.json(
      { error: "ImgBB rejected the upload. Try again." },
      { status: 502 }
    )
  return NextResponse.json({ url: json.data.url as string })
}
