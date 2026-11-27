"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"
import { requireAdmin } from "@/lib/auth"
import { isSection, sections } from "@/lib/admin-config"
import { ownedMediaPath, validMedia } from "@/lib/media-validation.mjs"

function refresh() {
  revalidatePath("/", "layout")
}

export async function saveEntry(section: string, id: string | null, values: unknown, media?: FormData) {
  const db = await requireAdmin()
  if (!isSection(section)) return { error: "Bagian tidak valid" }
  if (id && !sections[section].singleton && !z.uuid().safeParse(id).success) return { error: "ID tidak valid" }
  const parsed = sections[section].schema.safeParse(values)
  if (!parsed.success) return { error: parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ") }
  const data = { ...parsed.data } as Record<string, unknown>
  for (const key of Object.keys(data)) if (data[key] === "" && (key.endsWith("_url") || key === "published_at")) data[key] = null
  if (section === "projects") {
    if (!data.slug || String(data.slug).trim() === "") {
      const baseSlug = String(data.title ?? "project")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") || "project"
      if (id) {
        const existing = await db.from("projects").select("slug").eq("id", id).maybeSingle()
        data.slug = existing.data?.slug || baseSlug
      } else {
        data.slug = `${baseSlug}-${Date.now().toString(36)}`
      }
    }
    if (!data.description_md && data.summary) data.description_md = data.summary
    if (!data.summary && data.description_md) data.summary = data.description_md
    if (data.is_published === undefined || data.is_published === null) data.is_published = true
    if (!data.metrics) data.metrics = []
    if (typeof data.category === "string" && data.category.trim()) {
      const cat = data.category.trim()
      const currentTags = Array.isArray(data.tags) ? [...(data.tags as string[])] : []
      if (!currentTags.includes(cat)) {
        data.tags = [cat, ...currentTags]
      }
    }
  }
  if (section === "articles") {
    if (data.status === "published" && !data.published_at) data.published_at = new Date().toISOString()
    const words = String(data.content_md).trim().split(/\s+/).filter(Boolean).length
    data.reading_minutes = Math.max(1, Math.ceil(words / 200))
  }
  const mediaFields: Record<string, string[]> = { profile: ["avatar_url", "cv_url"], site_settings: ["og_image_url", "hero_video_url"], tech_stack: ["icon_url"], projects: ["cover_url"], articles: ["cover_url"] }
  const keys = mediaFields[section] ?? []
  const files = keys.map((key) => [key, media?.get(key)] as const).filter((entry): entry is readonly [string, File] => entry[1] instanceof File && entry[1].size > 0)
  for (const [key, file] of files) {
    if (!validMedia(key, file)) return { error: `${key}: tipe file tidak didukung atau ukuran melebihi batas (maks. 20 MB)` }
  }
  let old: Record<string, unknown> | null = null
  if (keys.length && (id || sections[section].singleton)) {
    const existing = await db.from(section as "profile").select(keys.join(",")).eq("id", (sections[section].singleton ? 1 : id!) as never).maybeSingle()
    if (existing.error || !existing.data) return { error: existing.error?.message ?? "Data tidak ditemukan" }
    old = existing.data as unknown as Record<string, unknown>
  }
  const uploaded: string[] = []
  for (const [key, file] of files) {
    const ext = ({ "application/pdf": "pdf", "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif", "video/mp4": "mp4", "video/webm": "webm" } as Record<string, string>)[file.type]
    const path = `${section}/${crypto.randomUUID()}.${ext}`
    const { error } = await db.storage.from("portfolio-media").upload(path, file, { contentType: file.type })
    if (error) {
      if (uploaded.length) await db.storage.from("portfolio-media").remove(uploaded)
      return { error: error.message }
    }
    uploaded.push(path)
    data[key] = db.storage.from("portfolio-media").getPublicUrl(path).data.publicUrl
  }
  // Each branch keeps the database client's insert types aligned with its table.
  let result
  if (section === "profile") result = await db.from("profile").update(data as never).eq("id", 1).select("id").maybeSingle()
  else if (section === "site_settings") result = await db.from("site_settings").update(data as never).eq("id", 1).select("id").maybeSingle()
  else {
    const table = db.from(section)
    result = id ? await table.update(data as never).eq("id", id).select("id").maybeSingle() : await table.insert(data as never).select("id").maybeSingle()
    if (section === "projects" && result.error && (result.error.code === "42703" || result.error.message.includes("category"))) {
      const { category: _omitted, ...dataWithoutCategory } = data
      result = id ? await table.update(dataWithoutCategory as never).eq("id", id).select("id").maybeSingle() : await table.insert(dataWithoutCategory as never).select("id").maybeSingle()
    }
  }
  if (result.error || !result.data) {
    if (uploaded.length) await db.storage.from("portfolio-media").remove(uploaded)
    return { error: result.error?.code === "23505" ? "Slug sudah digunakan" : result.error?.message ?? "Data tidak ditemukan atau tidak dapat disimpan" }
  }
  if (old) {
    const prefix = db.storage.from("portfolio-media").getPublicUrl("").data.publicUrl
    const paths = keys.flatMap((key) => {
      const url = old?.[key]
      if (typeof url !== "string" || url === data[key] || !url.startsWith(prefix)) return []
      const path = url.slice(prefix.length)
      return ownedMediaPath(path) ? [path] : []
    })
    if (paths.length) await db.storage.from("portfolio-media").remove(paths)
  }
  refresh()
  return { success: true, mediaUrls: Object.fromEntries(files.map(([key]) => [key, data[key]])) }
}

export async function deleteEntry(section: string, id: string) {
  const db = await requireAdmin()
  if (!isSection(section) || sections[section].singleton || !z.uuid().safeParse(id).success) return { error: "Permintaan tidak valid" }
  const { data, error } = await db.from(section as "projects" | "articles" | "contact_links" | "tech_stack").delete().eq("id", id).select("id").maybeSingle()
  if (error || !data) return { error: error?.message ?? "Data tidak ditemukan" }
  refresh()
  return { success: true }
}
