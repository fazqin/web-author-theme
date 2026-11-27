"use client"

import { useState, useEffect, useRef, useTransition, useCallback } from "react"
import { useRouter } from "next/navigation"
import imageCompression from "browser-image-compression"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { saveEntry, deleteEntry } from "@/app/admin/(protected)/actions"
import { Markdown } from "@/components/public/markdown"

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

export function generateSeoTitle(title: string): string {
  const clean = title.trim()
  if (!clean) return ""
  const suffix = " | Faza Qinthoro"
  const full = `${clean}${suffix}`
  if (full.length <= 60) return full
  const maxCleanLen = 60 - suffix.length
  return `${clean.slice(0, maxCleanLen).trimEnd()}${suffix}`
}

export function generateSeoDescription(excerpt: string, markdownContent: string): string {
  const cleanExcerpt = (excerpt || "").trim()
  if (cleanExcerpt) {
    if (cleanExcerpt.length <= 155) return cleanExcerpt
    const cut = cleanExcerpt.slice(0, 155)
    const lastSpace = cut.lastIndexOf(" ")
    return (lastSpace > 80 ? cut.slice(0, lastSpace) : cut).trimEnd()
  }

  const stripped = (markdownContent || "")
    .replace(/!\[.*?\]\(.*?\)/g, "")
    .replace(/\[(.*?)\]\(.*?\)/g, "$1")
    .replace(/`{1,3}[\s\S]*?`{1,3}/g, "")
    .replace(/#{1,6}\s+/g, "")
    .replace(/(\*\*|__)(.*?)\1/g, "$2")
    .replace(/(\*|_)(.*?)\1/g, "$2")
    .replace(/>\s+/g, "")
    .replace(/[-*+]\s+/g, "")
    .replace(/\|.*?\|/g, "")
    .replace(/\s+/g, " ")
    .trim()

  if (!stripped) return ""
  if (stripped.length <= 155) return stripped
  const cut = stripped.slice(0, 155)
  const lastSpace = cut.lastIndexOf(" ")
  return (lastSpace > 80 ? cut.slice(0, lastSpace) : cut).trimEnd()
}

interface ArticleFormValues {
  title: string
  slug: string
  excerpt: string
  content_md: string
  cover_url: string
  cover_alt: string
  tags: string
  status: "draft" | "published"
  published_at: string
  seo_title: string
  seo_description: string
}

export function ArticleEditorForm({ row }: { row?: Record<string, unknown> }) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [uploadingImage, setUploadingImage] = useState(false)
  const [uploadingCover, setUploadingCover] = useState(false)

  const articleId = row?.id ? String(row.id) : null
  const storageKey = articleId ? `article-draft-${articleId}` : "new-article-draft"

  const initialValues: ArticleFormValues = {
    title: String(row?.title ?? ""),
    slug: String(row?.slug ?? ""),
    excerpt: String(row?.excerpt ?? ""),
    content_md: String(row?.content_md ?? ""),
    cover_url: String(row?.cover_url ?? ""),
    cover_alt: String(row?.cover_alt ?? ""),
    tags: Array.isArray(row?.tags) ? row.tags.join(", ") : String(row?.tags ?? ""),
    status: (row?.status === "published" ? "published" : "draft") as "draft" | "published",
    published_at: String(row?.published_at ?? ""),
    seo_title: String(row?.seo_title ?? ""),
    seo_description: String(row?.seo_description ?? ""),
  }

  const [values, setValues] = useState<ArticleFormValues>(initialValues)
  const [isSlugManual, setIsSlugManual] = useState<boolean>(() => Boolean(row?.id && row?.slug))
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)
  const [localDraftRestored, setLocalDraftRestored] = useState(false)
  const [lastAutoSavedTime, setLastAutoSavedTime] = useState<string | null>(null)
  const [lastServerSavedTime, setLastServerSavedTime] = useState<string | null>(null)
  const [viewMode, setViewMode] = useState<"write" | "preview" | "split">("write")

  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const imageInputRef = useRef<HTMLInputElement>(null)
  const coverInputRef = useRef<HTMLInputElement>(null)

  // 1. Cek draft lokal di localStorage saat pertama kali dimuat
  useEffect(() => {
    try {
      const rawDraft = localStorage.getItem(storageKey)
      if (rawDraft) {
        const parsed = JSON.parse(rawDraft)
        if (parsed?.values && typeof parsed.values === "object") {
          const hasDifferentContent =
            parsed.values.title !== initialValues.title ||
            parsed.values.content_md !== initialValues.content_md ||
            parsed.values.excerpt !== initialValues.excerpt
          if (hasDifferentContent) {
            setValues((prev) => ({ ...prev, ...parsed.values }))
            setLocalDraftRestored(true)
            if (parsed.savedAt) {
              setLastAutoSavedTime(
                new Date(parsed.savedAt).toLocaleTimeString("id-ID", {
                  hour: "2-digit",
                  minute: "2-digit",
                })
              )
            }
          }
        }
      }
    } catch {}
  }, [storageKey])

  // 2. Auto-save lokal setiap 1500ms setelah user berhenti mengetik (debounced)
  useEffect(() => {
    if (!hasUnsavedChanges) return
    const timer = setTimeout(() => {
      try {
        localStorage.setItem(
          storageKey,
          JSON.stringify({
            values,
            savedAt: Date.now(),
          })
        )
        setLastAutoSavedTime(
          new Date().toLocaleTimeString("id-ID", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          })
        )
      } catch {}
    }, 1500)
    return () => clearTimeout(timer)
  }, [values, hasUnsavedChanges, storageKey])

  // 3. Proteksi keluar halaman jika ada perubahan belum disimpan ke server
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault()
        e.returnValue = ""
      }
    }
    window.addEventListener("beforeunload", handleBeforeUnload)
    return () => window.removeEventListener("beforeunload", handleBeforeUnload)
  }, [hasUnsavedChanges])

  const setField = useCallback(
    <K extends keyof ArticleFormValues>(key: K, val: ArticleFormValues[K]) => {
      setValues((prev) => ({ ...prev, [key]: val }))
      setHasUnsavedChanges(true)
    },
    []
  )

  // Auto-slug dari judul artikel selama belum diedit manual
  const handleTitleChange = (val: string) => {
    setField("title", val)
    if (!isSlugManual) {
      setField("slug", slugify(val))
    }
  }

  const handleSlugChange = (val: string) => {
    setIsSlugManual(true)
    setField("slug", slugify(val))
  }

  // Reset draft lokal ke data awal server
  const handleResetDraft = () => {
    try {
      localStorage.removeItem(storageKey)
    } catch {}
    setValues(initialValues)
    setLocalDraftRestored(false)
    setHasUnsavedChanges(false)
    setLastAutoSavedTime(null)
    toast.info("Draft lokal direset ke versi server")
  }

  // Toolbar formatting helper
  const insertFormatting = useCallback(
    (before: string, after: string = "", placeholder: string = "") => {
      const textarea = textareaRef.current
      if (!textarea) return
      const start = textarea.selectionStart
      const end = textarea.selectionEnd
      const text = textarea.value
      const selected = text.slice(start, end) || placeholder
      const replacement = `${before}${selected}${after}`
      const newText = text.slice(0, start) + replacement + text.slice(end)

      setField("content_md", newText)

      setTimeout(() => {
        textarea.focus()
        textarea.setSelectionRange(
          start + before.length,
          start + before.length + selected.length
        )
      }, 0)
    },
    [setField]
  )

  // Upload file gambar dan sisipkan sintaks ![alt](url) tepat di posisi kursor
  const uploadAndInsertImage = async (file: File) => {
    setUploadingImage(true)
    try {
      const compressed =
        file.type.startsWith("image/") && file.type !== "image/gif"
          ? await imageCompression(file, { maxSizeMB: 0.8, maxWidthOrHeight: 1920, useWebWorker: true })
          : file

      const fd = new FormData()
      fd.append("section", "articles")
      fd.append("key", "cover_url")
      fd.append("file", compressed)

      const res = await fetch("/api/admin/upload", { method: "POST", body: fd })
      const data = await res.json()
      if (!res.ok || data.error) throw new Error(data.error || "Gagal mengunggah gambar")

      const alt = file.name.replace(/\.[^/.]+$/, "").replace(/[-_]+/g, " ")
      insertFormatting(`\n![${alt}](`, ")\n", data.url)
      toast.success("Gambar berhasil diunggah & disisipkan!")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal upload gambar")
    } finally {
      setUploadingImage(false)
    }
  }

  // Upload cover image
  const uploadCoverImage = async (file: File) => {
    setUploadingCover(true)
    try {
      const compressed =
        file.type.startsWith("image/") && file.type !== "image/gif"
          ? await imageCompression(file, { maxSizeMB: 0.8, maxWidthOrHeight: 1920, useWebWorker: true })
          : file

      const fd = new FormData()
      fd.append("section", "articles")
      fd.append("key", "cover_url")
      fd.append("file", compressed)

      const res = await fetch("/api/admin/upload", { method: "POST", body: fd })
      const data = await res.json()
      if (!res.ok || data.error) throw new Error(data.error || "Gagal mengunggah cover")

      setField("cover_url", data.url)
      if (!values.cover_alt) {
        setField("cover_alt", values.title || "Cover Artikel")
      }
      toast.success("Cover berhasil diunggah!")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal upload cover")
    } finally {
      setUploadingCover(false)
    }
  }

  // Live SEO Auto-generated Values
  const liveSeoTitle = generateSeoTitle(values.title)
  const liveSeoDescription = generateSeoDescription(values.excerpt, values.content_md)

  // Submit Handler
  const handleSave = (targetStatus?: "draft" | "published") => {
    startTransition(async () => {
      try {
        const nextStatus = targetStatus || values.status
        const nextPublishedAt =
          nextStatus === "published"
            ? values.published_at || new Date().toISOString()
            : values.published_at || ""

        const finalSlug = slugify(values.slug || values.title || "article")
        if (!finalSlug) {
          throw new Error("Slug URL wajib terisi")
        }

        const payload: Record<string, unknown> = {
          title: values.title.trim(),
          slug: finalSlug,
          excerpt: values.excerpt.trim(),
          content_md: values.content_md,
          cover_url: values.cover_url.trim() || "",
          cover_alt: values.cover_alt.trim() || values.title.trim() || "Cover Artikel",
          tags: values.tags
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
          status: nextStatus,
          published_at: nextPublishedAt,
          seo_title: values.seo_title.trim() || liveSeoTitle,
          seo_description: values.seo_description.trim() || liveSeoDescription,
        }

        const result = await saveEntry("articles", articleId, payload)
        if (result.error) {
          toast.error(result.error)
          return
        }

        // Hapus draft lokal setelah berhasil disimpan ke Supabase
        try {
          localStorage.removeItem(storageKey)
        } catch {}

        setLocalDraftRestored(false)
        setHasUnsavedChanges(false)
        setValues((prev) => ({
          ...prev,
          status: nextStatus,
          published_at: nextPublishedAt,
          slug: finalSlug,
        }))
        setLastServerSavedTime(
          new Date().toLocaleTimeString("id-ID", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          })
        )

        toast.success(nextStatus === "published" ? "Artikel berhasil dipublish!" : "Draft artikel tersimpan")
        router.refresh()
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Gagal menyimpan artikel")
      }
    })
  }

  const handleDelete = async () => {
    if (!articleId) return
    if (!confirm("Hapus artikel ini secara permanen?")) return
    startTransition(async () => {
      const res = await deleteEntry("articles", articleId)
      if (res.error) {
        toast.error(res.error)
      } else {
        try {
          localStorage.removeItem(storageKey)
        } catch {}
        toast.success("Artikel berhasil dihapus")
        router.refresh()
      }
    })
  }

  return (
    <div className="space-y-6">
      {/* Banner Pemulihan Draft Lokal */}
      {localDraftRestored && (
        <div className="flex items-center justify-between gap-3 rounded-md border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-700 dark:text-amber-300">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
            <span>
              <strong>Draft lokal dipulihkan</strong>
              {lastAutoSavedTime && ` (tersimpan otomatis pukul ${lastAutoSavedTime})`}.
            </span>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleResetDraft}
            className="h-7 text-xs font-medium text-amber-700 hover:bg-amber-500/20 dark:text-amber-300"
          >
            Reset ke Versi Server
          </Button>
        </div>
      )}

      {/* Sticky Action Bar */}
      <div className="sticky top-4 z-20 flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-background/95 p-3.5 shadow-sm backdrop-blur">
        <div className="flex flex-wrap items-center gap-3">
          <Badge
            variant={values.status === "published" ? "default" : "secondary"}
            className={
              values.status === "published"
                ? "bg-emerald-600 hover:bg-emerald-600 text-white font-mono uppercase tracking-wider"
                : "font-mono uppercase tracking-wider"
            }
          >
            {values.status}
          </Badge>

          <span className="text-xs text-muted-foreground">
            {lastServerSavedTime ? (
              <>Tersimpan ke server jam {lastServerSavedTime}</>
            ) : lastAutoSavedTime ? (
              <>Tersimpan otomatis di perangkat jam {lastAutoSavedTime}</>
            ) : hasUnsavedChanges ? (
              <span className="text-amber-600 dark:text-amber-400">Ada perubahan belum disimpan</span>
            ) : (
              "Semua perubahan tersimpan"
            )}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {articleId && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={pending}
              onClick={handleDelete}
              className="text-red-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30"
            >
              Hapus
            </Button>
          )}

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={pending}
            onClick={() => handleSave("draft")}
          >
            {pending ? "Menyimpan..." : "Simpan Draft"}
          </Button>

          <Button
            type="button"
            size="sm"
            disabled={pending}
            onClick={() => handleSave("published")}
            className="bg-emerald-600 font-semibold text-white hover:bg-emerald-700"
          >
            {pending ? "Menyimpan..." : values.status === "published" ? "Perbarui Publish" : "Publish Sekarang ↗"}
          </Button>
        </div>
      </div>

      {/* Form Utama Penulisan */}
      <div className="space-y-6">
        {/* 1. Judul Artikel */}
        <div className="space-y-2">
          <Label htmlFor="article-title" className="text-sm font-semibold text-foreground">
            Judul Artikel <span className="text-red-500">*</span>
          </Label>
          <Input
            id="article-title"
            value={values.title}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder="Tulis judul artikel yang menarik..."
            required
            className="h-12 text-lg font-semibold tracking-tight md:text-xl"
          />
        </div>

        {/* 2. Slug URL dengan Prefix */}
        <div className="space-y-1.5">
          <Label htmlFor="article-slug" className="text-xs font-medium text-muted-foreground">
            Slug URL (otomatis terisi dari judul)
          </Label>
          <div className="flex items-center rounded-md border bg-muted/40 font-mono text-sm focus-within:ring-1 focus-within:ring-ring">
            <span className="select-none px-3 text-xs text-muted-foreground border-r bg-muted/70 py-2">
              /articles/
            </span>
            <input
              id="article-slug"
              value={values.slug}
              onChange={(e) => handleSlugChange(e.target.value)}
              placeholder="judul-artikel-kebab-case"
              className="w-full bg-transparent px-3 py-2 text-sm outline-none font-mono"
            />
            {isSlugManual && (
              <button
                type="button"
                onClick={() => {
                  setIsSlugManual(false)
                  setField("slug", slugify(values.title))
                  toast.info("Slug disinkronkan kembali dengan judul")
                }}
                className="px-2.5 text-xs text-muted-foreground hover:text-foreground"
                title="Sinkronkan ulang dengan judul"
              >
                ↻ Re-sync
              </button>
            )}
          </div>
        </div>

        {/* 3. Ringkasan (Excerpt) & Topik/Tag */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="article-excerpt" className="text-xs font-medium">
              Ringkasan (Excerpt) <span className="text-muted-foreground">(2–3 baris)</span>
            </Label>
            <Textarea
              id="article-excerpt"
              value={values.excerpt}
              onChange={(e) => setField("excerpt", e.target.value)}
              placeholder="Ringkasan singkat artikel untuk preview kartu dan feed..."
              rows={3}
              className="text-sm resize-y"
            />
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="article-tags" className="text-xs font-medium">
                Topik / Tag <span className="text-muted-foreground">(pisahkan dengan koma)</span>
              </Label>
              <Input
                id="article-tags"
                value={values.tags}
                onChange={(e) => setField("tags", e.target.value)}
                placeholder="Contoh: Data Science, Python, Machine Learning"
                className="text-sm"
              />
            </div>

            {/* Cover Image Ringkas */}
            <div className="space-y-2">
              <Label className="text-xs font-medium">Cover Image (Opsional)</Label>
              <div className="flex items-center gap-2">
                <Input
                  type="url"
                  value={values.cover_url}
                  onChange={(e) => setField("cover_url", e.target.value)}
                  placeholder="https://... atau klik upload"
                  className="text-sm font-mono"
                />
                <input
                  type="file"
                  ref={coverInputRef}
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) uploadCoverImage(file)
                    e.target.value = ""
                  }}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={uploadingCover}
                  onClick={() => coverInputRef.current?.click()}
                  className="shrink-0 text-xs"
                >
                  {uploadingCover ? "Mengunggah..." : "Upload Cover"}
                </Button>
              </div>
              {values.cover_url && (
                <div className="flex items-center gap-2 pt-1 text-xs text-muted-foreground">
                  <span className="inline-block h-6 w-10 overflow-hidden rounded border bg-muted">
                    <img src={values.cover_url} alt="Cover preview" className="h-full w-full object-cover" />
                  </span>
                  <span className="truncate max-w-xs">{values.cover_url}</span>
                  <button
                    type="button"
                    onClick={() => setField("cover_url", "")}
                    className="text-red-500 hover:underline"
                  >
                    Hapus
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 4. Isi Artikel (Markdown) dengan Toolbar Format Cepat & Mode View */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-2">
            <Label htmlFor="article-content" className="text-sm font-semibold text-foreground">
              Isi Artikel (Markdown) <span className="text-red-500">*</span>
            </Label>

            {/* Mode Tab Switcher */}
            <div className="inline-flex rounded-lg border bg-muted/40 p-0.5 text-xs font-medium">
              <button
                type="button"
                onClick={() => setViewMode("write")}
                className={`rounded-md px-3 py-1 transition-colors ${
                  viewMode === "write"
                    ? "bg-background text-foreground shadow-xs font-semibold"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Write
              </button>
              <button
                type="button"
                onClick={() => setViewMode("preview")}
                className={`rounded-md px-3 py-1 transition-colors ${
                  viewMode === "preview"
                    ? "bg-background text-foreground shadow-xs font-semibold"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Preview
              </button>
              <button
                type="button"
                onClick={() => setViewMode("split")}
                className={`hidden lg:inline-block rounded-md px-3 py-1 transition-colors ${
                  viewMode === "split"
                    ? "bg-background text-foreground shadow-xs font-semibold"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Split View
              </button>
            </div>
          </div>

          {/* Toolbar Format Cepat */}
          {(viewMode === "write" || viewMode === "split") && (
            <div className="flex flex-wrap items-center gap-1 rounded-md border bg-muted/30 p-1.5 text-xs">
              <button
                type="button"
                onClick={() => insertFormatting("## ", "\n", "Judul Bagian")}
                className="rounded px-2 py-1 font-semibold hover:bg-muted text-foreground"
                title="Heading 2"
              >
                H2
              </button>
              <button
                type="button"
                onClick={() => insertFormatting("### ", "\n", "Sub-bagian")}
                className="rounded px-2 py-1 font-semibold hover:bg-muted text-foreground"
                title="Heading 3"
              >
                H3
              </button>
              <span className="h-4 w-px bg-border mx-1" />
              <button
                type="button"
                onClick={() => insertFormatting("**", "**", "teks tebal")}
                className="rounded px-2 py-1 font-bold hover:bg-muted text-foreground"
                title="Bold"
              >
                B
              </button>
              <button
                type="button"
                onClick={() => insertFormatting("*", "*", "teks miring")}
                className="rounded px-2 py-1 italic hover:bg-muted text-foreground"
                title="Italic"
              >
                I
              </button>
              <span className="h-4 w-px bg-border mx-1" />
              <button
                type="button"
                onClick={() => insertFormatting("- ", "\n", "Item daftar")}
                className="rounded px-2 py-1 hover:bg-muted text-foreground"
                title="Bullet List"
              >
                • List
              </button>
              <button
                type="button"
                onClick={() => insertFormatting("```python\n", "\n```\n", "# tulis kode disini")}
                className="rounded px-2 py-1 font-mono hover:bg-muted text-foreground"
                title="Code Block"
              >
                &lt;/&gt; Code
              </button>
              <button
                type="button"
                onClick={() =>
                  insertFormatting(
                    "| Kolom 1 | Kolom 2 |\n| :--- | :--- |\n| Data A | Data B |\n",
                    ""
                  )
                }
                className="rounded px-2 py-1 hover:bg-muted text-foreground"
                title="Tabel GFM"
              >
                ▦ Tabel
              </button>
              <button
                type="button"
                onClick={() => insertFormatting("> ", "\n", "Kutipan atau insight penting...")}
                className="rounded px-2 py-1 hover:bg-muted text-foreground"
                title="Blockquote"
              >
                ” Quote
              </button>
              <span className="h-4 w-px bg-border mx-1" />

              {/* Upload / Sisipkan Gambar */}
              <input
                type="file"
                ref={imageInputRef}
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) uploadAndInsertImage(file)
                  e.target.value = ""
                }}
              />
              <button
                type="button"
                disabled={uploadingImage}
                onClick={() => imageInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded bg-background px-2.5 py-1 font-medium shadow-2xs hover:bg-muted text-foreground border"
                title="Upload gambar ke bucket dan sisipkan di artikel"
              >
                {uploadingImage ? "Mengunggah..." : "🖼 Sisipkan Gambar"}
              </button>
              <button
                type="button"
                onClick={() => {
                  const url = window.prompt("Masukkan URL Gambar:")
                  if (url?.trim()) {
                    const alt = window.prompt("Deskripsi Gambar (Alt):", "Ilustrasi") || "Ilustrasi"
                    insertFormatting(`![${alt}](`, ")", url.trim())
                  }
                }}
                className="rounded px-2 py-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                title="Sisipkan Gambar dari URL"
              >
                via URL
              </button>
            </div>
          )}

          {/* Area Konten: Write / Preview / Split View */}
          <div
            className={
              viewMode === "split"
                ? "grid grid-cols-1 lg:grid-cols-2 gap-4 items-start"
                : "block"
            }
          >
            {/* Editor Textarea */}
            {(viewMode === "write" || viewMode === "split") && (
              <div className="space-y-1">
                {viewMode === "split" && (
                  <span className="text-xs font-mono font-medium text-muted-foreground">EDITOR</span>
                )}
                <Textarea
                  id="article-content"
                  ref={textareaRef}
                  value={values.content_md}
                  onChange={(e) => setField("content_md", e.target.value)}
                  placeholder="Mulai menulis artikel dengan Markdown lengkap..."
                  required
                  rows={20}
                  className="min-h-[420px] font-mono text-sm leading-relaxed"
                />
              </div>
            )}

            {/* Live Markdown Preview */}
            {(viewMode === "preview" || viewMode === "split") && (
              <div className="space-y-1">
                {viewMode === "split" && (
                  <span className="text-xs font-mono font-medium text-muted-foreground">LIVE PREVIEW</span>
                )}
                <div className="min-h-[420px] max-h-[700px] overflow-y-auto rounded-md border bg-background p-6 shadow-2xs">
                  {values.content_md.trim() ? (
                    <Markdown>{values.content_md}</Markdown>
                  ) : (
                    <p className="text-sm italic text-muted-foreground">
                      Ketik konten artikel di editor untuk melihat preview visual...
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 5. Auto-Generate SEO Title & SEO Description (Lipat di <details>) */}
        <details className="rounded-lg border bg-muted/15 p-4 transition-all">
          <summary className="cursor-pointer text-sm font-semibold text-foreground hover:text-primary">
            SEO & Metadata (Otomatis — Klik untuk Ubah Manual)
          </summary>
          <div className="mt-4 grid gap-4 pt-2 border-t">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="article-seo-title" className="text-xs font-medium">
                  SEO Title
                </Label>
                <span className="text-[11px] text-muted-foreground">
                  Panjang: {(values.seo_title || liveSeoTitle).length}/60 karakter
                </span>
              </div>
              <Input
                id="article-seo-title"
                value={values.seo_title}
                onChange={(e) => setField("seo_title", e.target.value)}
                placeholder={liveSeoTitle || "Judul Artikel | Faza Qinthoro"}
                className="text-sm"
              />
              <p className="text-[11px] text-muted-foreground">
                Nilai aktif di Google:{" "}
                <span className="font-semibold text-foreground">
                  {values.seo_title.trim() || liveSeoTitle || "—"}
                </span>
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="article-seo-description" className="text-xs font-medium">
                  SEO Description
                </Label>
                <span className="text-[11px] text-muted-foreground">
                  Panjang: {(values.seo_description || liveSeoDescription).length}/155 karakter
                </span>
              </div>
              <Textarea
                id="article-seo-description"
                value={values.seo_description}
                onChange={(e) => setField("seo_description", e.target.value)}
                placeholder={liveSeoDescription || "Deskripsi ringkas otomatis diambil dari ringkasan atau artikel..."}
                rows={2}
                className="text-sm resize-y"
              />
              <p className="text-[11px] text-muted-foreground">
                Nilai aktif di Google:{" "}
                <span className="text-foreground">
                  {values.seo_description.trim() || liveSeoDescription || "—"}
                </span>
              </p>
            </div>
          </div>
        </details>
      </div>
    </div>
  )
}
