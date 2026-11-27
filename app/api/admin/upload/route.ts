import { NextResponse } from "next/server"
import { requireAdmin } from "@/lib/auth"
import { isSection } from "@/lib/admin-config"
import { validMedia } from "@/lib/media-validation.mjs"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function POST(request: Request) {
  try {
    const db = await requireAdmin()
    const formData = await request.formData()
    const section = formData.get("section")
    const key = formData.get("key")
    const file = formData.get("file")

    if (typeof section !== "string" || !isSection(section)) {
      return NextResponse.json({ error: "Bagian tidak valid" }, { status: 400 })
    }
    if (typeof key !== "string" || !file || !(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: "File tidak valid" }, { status: 400 })
    }
    if (!validMedia(key, file)) {
      return NextResponse.json(
        { error: `${key}: tipe file tidak didukung atau ukuran melebihi batas (maks. 20 MB)` },
        { status: 400 }
      )
    }

    const ext = ({
      "application/pdf": "pdf",
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
      "image/gif": "gif",
      "video/mp4": "mp4",
      "video/webm": "webm",
    } as Record<string, string>)[file.type]

    if (!ext) {
      return NextResponse.json({ error: "Format file tidak didukung" }, { status: 400 })
    }

    const path = `${section}/${crypto.randomUUID()}.${ext}`
    const { error } = await db.storage.from("portfolio-media").upload(path, file, { contentType: file.type })
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    const publicUrl = db.storage.from("portfolio-media").getPublicUrl(path).data.publicUrl
    return NextResponse.json({ success: true, url: publicUrl, path })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal mengunggah file media" },
      { status: 500 }
    )
  }
}
