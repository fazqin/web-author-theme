"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import imageCompression from "browser-image-compression"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { saveEntry, deleteEntry } from "@/app/admin/(protected)/actions"
import type { Section } from "@/lib/admin-config"
import { validMedia } from "@/lib/media-validation.mjs"
import { TechIconBadge, resolveTechIcon } from "@/lib/tech-icons"
import { ArticleEditorForm } from "./article-editor"

const fields: Record<Section, string[]> = {
  profile: ["full_name", "headline", "short_bio", "long_bio_md", "location", "avatar_url", "cv_url", "facts", "available_for_work"],
  site_settings: ["site_name", "tagline", "meta_title", "meta_description", "og_image_url", "hero_video_url", "contact_heading", "contact_text", "footer_text"],
  tech_stack: ["name", "category", "icon_slug", "icon_url", "sort_order", "is_visible"],
  projects: ["title", "summary", "cover_url", "tags", "category", "sort_order", "demo_url", "repo_url", "is_featured"],
  contact_links: ["label", "kind", "url", "sort_order", "is_visible"],
  articles: ["title", "slug", "excerpt", "content_md", "cover_url", "cover_alt", "tags", "status", "published_at", "seo_title", "seo_description"],
}
const booleans = ["is_visible", "is_featured", "is_published", "available_for_work"]
const long = ["long_bio_md", "description_md", "content_md", "short_bio", "summary", "excerpt", "contact_text", "meta_description", "seo_description"]
const defaults: Record<string, unknown> = { sort_order: 0, is_visible: true, available_for_work: true, is_featured: false, is_published: true, status: "draft", kind: "link", category: "", tags: [], facts: [], metrics: [] }

const labels: Record<string, string> = {
  title: "Nama Project",
  summary: "Deskripsi",
  cover_url: "Cover / Thumbnail",
  tags: "Tech stack yg digunakan",
  category: "Category",
  sort_order: "Display order (Default 0)",
  demo_url: "Demo URL",
  repo_url: "GitHub URL",
  is_featured: "Featured project?",
  full_name: "Nama Lengkap",
  headline: "Headline",
  short_bio: "Bio Singkat",
  long_bio_md: "Bio Lengkap (Markdown)",
  location: "Lokasi",
  avatar_url: "Foto Profil",
  cv_url: "File CV (PDF)",
  available_for_work: "Tersedia untuk Pekerjaan",
  site_name: "Nama Situs",
  tagline: "Tagline",
  hero_video_url: "Hero Video URL",
  content_md: "Konten Artikel (Markdown)",
  status: "Status",
}

const placeholders: Record<string, string> = {
  title: "Masukkan nama project",
  summary: "Deskripsi singkat mengenai project ini...",
  tags: "Contoh: Python, Scikit-Learn, BigQuery (pisahkan dengan koma)",
  category: "Contoh: Machine Learning, Data Engineering",
  sort_order: "0",
  demo_url: "https://...",
  repo_url: "https://github.com/...",
}

const isRequired = (sec: Section, key: string) => {
  if (sec === "projects") return key === "title" || key === "summary"
  return ["full_name", "site_name", "name", "category", "label", "title"].includes(key)
}

export function Editor({ section, row, singleton }: { section: Section; row?: Record<string, unknown>; singleton: boolean }) {
  if (section === "articles") {
    return <ArticleEditorForm row={row} />
  }

  const router = useRouter()
  const [pending, startTransition] = useTransition()

  const getInitialValue = (key: string) => {
    if (key === "tags") {
      const raw = row?.tags
      return Array.isArray(raw) ? raw.join(", ") : (typeof raw === "string" ? raw : "")
    }
    if (key === "summary" && !row?.summary && row?.description_md) {
      return String(row.description_md)
    }
    return row?.[key] ?? defaults[key] ?? ""
  }

  const [values, setValues] = useState<Record<string, unknown>>(() =>
    Object.fromEntries(fields[section].map((key) => [key, getInitialValue(key)]))
  )
  const [files, setFiles] = useState<Record<string, File>>({})
  const mediaKeys = section === "profile" ? ["avatar_url", "cv_url"] : section === "site_settings" ? ["og_image_url", "hero_video_url"] : section === "tech_stack" ? ["icon_url"] : section === "projects" ? ["cover_url"] : []
  const set = (key: string, value: unknown) => setValues((v) => ({ ...v, [key]: value }))
  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    startTransition(async () => {
      try {
        const nextValues = { ...values }
        if (typeof nextValues.tags === "string") {
          nextValues.tags = (nextValues.tags as string)
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        }
        if (section === "tech_stack") {
          const customSlug = String(nextValues.icon_slug ?? "").trim()
          if (!customSlug) {
            const resolved = resolveTechIcon(String(nextValues.name ?? ""))
            nextValues.icon_slug = resolved.storageSlug
          }
          if (nextValues.sort_order === undefined || nextValues.sort_order === null || nextValues.sort_order === "") {
            nextValues.sort_order = 0
          }
          if (nextValues.is_visible === undefined || nextValues.is_visible === null) {
            nextValues.is_visible = true
          }
        }
        const uploadedUrls: Record<string, string> = {}

        for (const [key, rawFile] of Object.entries(files)) {
          if (!validMedia(key, rawFile)) {
            throw new Error(`${key}: tipe file tidak didukung atau ukuran melebihi batas (maks. 20 MB)`)
          }
          const fileToUpload =
            rawFile.type.startsWith("image/") && rawFile.type !== "image/gif"
              ? await imageCompression(rawFile, { maxSizeMB: 0.7, maxWidthOrHeight: 1920, useWebWorker: true })
              : rawFile

          const fd = new FormData()
          fd.append("section", section)
          fd.append("key", key)
          fd.append("file", fileToUpload)

          const res = await fetch("/api/admin/upload", {
            method: "POST",
            body: fd,
          })

          const data = await res.json()
          if (!res.ok || data.error) {
            throw new Error(data.error || "Gagal mengunggah file media")
          }
          nextValues[key] = data.url
          uploadedUrls[key] = data.url
        }

        const result = await saveEntry(section, row?.id ? String(row.id) : null, nextValues)
        if (result.error) toast.error(result.error)
        else {
          setFiles({})
          if (!row && !singleton) {
            setValues(Object.fromEntries(fields[section].map((key) => [key, key === "tags" ? "" : defaults[key] ?? ""])))
          } else {
            setValues((current) => ({ ...current, ...uploadedUrls, ...result.mediaUrls }))
          }
          toast.success("Data tersimpan")
          router.refresh()
        }
      } catch (error) { toast.error(error instanceof Error ? error.message : "Gagal menyimpan data") }
    })
  }
  return <form onSubmit={submit} className="grid gap-4 rounded-lg border p-5">
    {section === "tech_stack" ? (
      <TechStackFormFields
        values={values}
        set={set}
        row={row}
        pending={pending}
        files={files}
        setFiles={setFiles}
      />
    ) : (
      fields[section].map((key) => {
      const req = isRequired(section, key)
      const labelText = labels[key] ?? key.replaceAll("_", " ")
      return (
        <div className="grid gap-2" key={key}>
          <Label htmlFor={`${row?.id ?? "new"}-${key}`} className="font-medium">
            {labelText}
            {req ? (
              <span className="ml-1 font-semibold text-red-500">* (Wajib)</span>
            ) : (
              <span className="ml-1 text-xs font-normal text-muted-foreground">(Opsional)</span>
            )}
          </Label>
          {booleans.includes(key) ? (
            <input
              id={`${row?.id ?? "new"}-${key}`}
              type="checkbox"
              checked={Boolean(values[key])}
              onChange={(e) => set(key, e.target.checked)}
              className="size-4"
            />
          ) : key === "status" || key === "kind" ? (
            <select
              id={`${row?.id ?? "new"}-${key}`}
              value={String(values[key])}
              onChange={(e) => set(key, e.target.value)}
              className="rounded-md border bg-background p-2"
            >
              {(key === "status" ? ["draft", "published"] : ["email", "linkedin", "github", "kaggle", "x", "instagram", "link"]).map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          ) : key === "facts" || key === "metrics" ? (
            <PairEditor value={values[key] as { label: string; value: string }[]} onChange={(v) => set(key, v)} />
          ) : key === "tags" ? (
            <Input
              id={`${row?.id ?? "new"}-${key}`}
              value={String(values[key] ?? "")}
              onChange={(e) => set(key, e.target.value)}
              placeholder={placeholders.tags}
            />
          ) : long.includes(key) ? (
            <>
              <Textarea
                id={`${row?.id ?? "new"}-${key}`}
                value={String(values[key] ?? "")}
                onChange={(e) => set(key, e.target.value)}
                rows={section === "projects" ? 4 : 6}
                required={req}
                placeholder={placeholders[key]}
              />
              {key.endsWith("_md") && (
                <details>
                  <summary>Preview Markdown</summary>
                  <div className="prose max-w-none">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{String(values[key])}</ReactMarkdown>
                  </div>
                </details>
              )}
            </>
          ) : (
            <Input
              id={`${row?.id ?? "new"}-${key}`}
              type={key === "sort_order" ? "number" : key.endsWith("_url") ? "url" : "text"}
              value={String(values[key] ?? "")}
              onChange={(e) => set(key, key === "sort_order" ? (e.target.value === "" ? 0 : Number(e.target.value)) : e.target.value)}
              required={req}
              placeholder={placeholders[key] ?? (key === "published_at" ? "2026-01-01T12:00:00Z" : undefined)}
            />
          )}
          {mediaKeys.includes(key) && (
            <>
              <Input
                type="file"
                aria-label={`Upload ${labelText}`}
                accept={key === "hero_video_url" ? "video/mp4,video/webm" : key === "cv_url" ? "application/pdf" : "image/jpeg,image/png,image/webp,image/gif"}
                disabled={pending}
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) setFiles((current) => ({ ...current, [key]: file }))
                  e.target.value = ""
                }}
              />
              {files[key] && (
                <p className="text-xs text-muted-foreground">
                  {files[key].name}{" "}
                  <button
                    type="button"
                    className="underline text-red-500"
                    onClick={() =>
                      setFiles((current) => {
                        const next = { ...current }
                        delete next[key]
                        return next
                      })
                    }
                  >
                    Batal upload
                  </button>
                </p>
              )}
            </>
          )}
        </div>
      )
    })
    )}
    <div className="flex gap-2"><Button disabled={pending}>Simpan</Button>{!singleton && Boolean(row?.id) && <Button type="button" variant="destructive" disabled={pending} onClick={() => { if (window.confirm("Hapus data ini?")) startTransition(async () => { const result = await deleteEntry(section, String(row?.id)); if (result.error) toast.error(result.error); else { toast.success("Data dihapus"); router.refresh() } }) }}>Hapus</Button>}</div>
  </form>
}

function PairEditor({ value, onChange }: { value: { label: string; value: string }[]; onChange: (value: { label: string; value: string }[]) => void }) {
  return <div className="grid gap-2">{value.map((pair, i) => <div className="flex gap-2" key={i}><Input aria-label={`Label ${i + 1}`} value={pair.label} onChange={(e) => onChange(value.map((v, n) => n === i ? { ...v, label: e.target.value } : v))} /><Input aria-label={`Nilai ${i + 1}`} value={pair.value} onChange={(e) => onChange(value.map((v, n) => n === i ? { ...v, value: e.target.value } : v))} /><Button type="button" variant="outline" onClick={() => onChange(value.filter((_, n) => n !== i))}>Hapus</Button></div>)}<Button type="button" variant="outline" onClick={() => onChange([...value, { label: "", value: "" }])}>Tambah</Button></div>
}

function TechStackFormFields({
  values,
  set,
  row,
  pending,
  files,
  setFiles,
}: {
  values: Record<string, unknown>
  set: (key: string, value: unknown) => void
  row?: Record<string, unknown>
  pending: boolean
  files: Record<string, File>
  setFiles: React.Dispatch<React.SetStateAction<Record<string, File>>>
}) {
  const name = String(values.name ?? "")
  const category = String(values.category ?? "")
  const customSlug = String(values.icon_slug ?? "")
  const customUrl = String(values.icon_url ?? "")

  const resolved = resolveTechIcon(name, customSlug)

  let providerLabel = "Monogram"
  let badgeClass = "bg-muted text-muted-foreground border-border"

  if (customUrl.trim() !== "") {
    providerLabel = "Custom Icon"
    badgeClass = "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20"
  } else if (name.trim()) {
    if (resolved.provider === "skillicons") {
      providerLabel = "Skillicons"
      badgeClass = "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20"
    } else if (resolved.provider === "simpleicons") {
      providerLabel = "Simple Icons"
      badgeClass = "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
    }
  }

  const QUICK_CATEGORIES = [
    "Data Science & ML",
    "Bahasa Pemrograman",
    "Database & Cloud",
    "Web & Automation",
  ]

  return (
    <>
      {/* 1. Nama Tech / Skill dengan Live Preview */}
      <div className="grid gap-2">
        <Label htmlFor={`${row?.id ?? "new"}-name`} className="font-medium">
          Nama Tech / Skill <span className="ml-1 font-semibold text-red-500">* (Wajib)</span>
        </Label>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <Input
            id={`${row?.id ?? "new"}-name`}
            value={name}
            onChange={(e) => set("name", e.target.value)}
            required
            placeholder="Contoh: Python, PyTorch, PostgreSQL, Next.js, Pandas..."
            className="flex-1"
          />
          {/* Live Preview Card */}
          <div className="flex items-center gap-3 rounded-lg border bg-muted/40 px-3 py-1.5 shrink-0">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-[#252525] p-0.5 shadow-xs">
              <TechIconBadge
                name={name || "Tech"}
                savedSlug={customSlug}
                customUrl={customUrl}
                color="F2EDE4"
              />
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] uppercase font-mono tracking-wider text-muted-foreground">
                Sumber Ikon
              </span>
              <span
                className={`inline-flex items-center text-[11px] font-semibold px-1.5 py-0.5 rounded border ${badgeClass}`}
              >
                {providerLabel}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Kategori dengan Quick-Select Chips */}
      <div className="grid gap-2">
        <Label htmlFor={`${row?.id ?? "new"}-category`} className="font-medium">
          Kategori <span className="ml-1 font-semibold text-red-500">* (Wajib)</span>
        </Label>
        <Input
          id={`${row?.id ?? "new"}-category`}
          value={category}
          onChange={(e) => set("category", e.target.value)}
          required
          placeholder="Pilih dari tombol di bawah atau ketik kategori baru"
        />
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs text-muted-foreground">Pilihan cepat:</span>
          {QUICK_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => set("category", cat)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                category === cat
                  ? "border-primary bg-primary text-primary-foreground shadow-xs"
                  : "border-border bg-background hover:bg-muted text-foreground"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Opsi Lanjutan & Custom Icon (Opsional) */}
      <details className="rounded-md border p-3 text-sm">
        <summary className="cursor-pointer font-medium text-muted-foreground hover:text-foreground">
          Opsi Lanjutan & Custom Icon (Opsional)
        </summary>
        <div className="mt-3 grid gap-4 pt-2">
          <div className="grid gap-1.5">
            <Label htmlFor={`${row?.id ?? "new"}-icon_slug`} className="text-xs font-medium">
              Override Icon Slug (otomatis diisi jika kosong)
            </Label>
            <Input
              id={`${row?.id ?? "new"}-icon_slug`}
              value={customSlug}
              onChange={(e) => set("icon_slug", e.target.value)}
              placeholder="Contoh: sk:py atau si:scikitlearn"
              className="h-8 text-xs font-mono"
            />
            <p className="text-[11px] text-muted-foreground">
              Format: <code className="text-primary font-mono">sk:slug</code> (Skillicons) atau{" "}
              <code className="text-primary font-mono">si:slug</code> (Simple Icons). Kosongkan untuk deteksi otomatis.
            </p>
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor={`${row?.id ?? "new"}-icon_url`} className="text-xs font-medium">
              Custom Icon URL / Upload Gambar Sendiri
            </Label>
            <Input
              id={`${row?.id ?? "new"}-icon_url`}
              type="url"
              value={customUrl}
              onChange={(e) => set("icon_url", e.target.value)}
              placeholder="https://... (atau upload file di bawah)"
              className="h-8 text-xs"
            />
            <Input
              type="file"
              aria-label="Upload Icon Image"
              accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
              disabled={pending}
              className="h-8 text-xs"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) setFiles((curr) => ({ ...curr, icon_url: file }))
                e.target.value = ""
              }}
            />
            {files.icon_url && (
              <p className="text-xs text-muted-foreground">
                {files.icon_url.name}{" "}
                <button
                  type="button"
                  className="text-red-500 underline"
                  onClick={() =>
                    setFiles((curr) => {
                      const next = { ...curr }
                      delete next.icon_url
                      return next
                    })
                  }
                >
                  Batal upload
                </button>
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-1.5">
              <Label htmlFor={`${row?.id ?? "new"}-sort_order`} className="text-xs font-medium">
                Urutan Tampilan (Default 0)
              </Label>
              <Input
                id={`${row?.id ?? "new"}-sort_order`}
                type="number"
                value={String(values.sort_order ?? 0)}
                onChange={(e) =>
                  set("sort_order", e.target.value === "" ? 0 : Number(e.target.value))
                }
                className="h-8 text-xs"
              />
            </div>
            <div className="flex items-center gap-2 pt-6">
              <input
                id={`${row?.id ?? "new"}-is_visible`}
                type="checkbox"
                checked={Boolean(values.is_visible !== false)}
                onChange={(e) => set("is_visible", e.target.checked)}
                className="size-4"
              />
              <Label
                htmlFor={`${row?.id ?? "new"}-is_visible`}
                className="cursor-pointer text-xs font-medium"
              >
                Tampilkan di website
              </Label>
            </div>
          </div>
        </div>
      </details>
    </>
  )
}
