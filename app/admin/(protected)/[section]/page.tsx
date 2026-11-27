import { notFound } from "next/navigation"
import { requireAdmin } from "@/lib/auth"
import { isSection, sections } from "@/lib/admin-config"
import { Editor } from "@/components/admin/editor"

export default async function SectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params
  if (!isSection(section)) notFound()
  const db = await requireAdmin()
  const { data, error } = await db.from(section).select("*")
  if (error) throw new Error(error.message)
  const rows = (data ?? []) as unknown as Record<string, unknown>[]

  if (section === "articles") {
    rows.sort(
      (a, b) =>
        new Date(String(b.created_at || b.published_at || 0)).getTime() -
        new Date(String(a.created_at || a.published_at || 0)).getTime()
    )
  } else {
    rows.sort((a, b) => Number(a.sort_order ?? 0) - Number(b.sort_order ?? 0))
  }

  return (
    <main className="mx-auto max-w-5xl space-y-6 p-6">
      <h1 className="text-3xl font-semibold">{sections[section].title}</h1>
      {sections[section].singleton ? (
        <Editor section={section} row={rows[0]} singleton />
      ) : (
        <>
          <details className="rounded-lg border p-4 bg-card shadow-2xs">
            <summary className="cursor-pointer font-semibold text-primary">
              + Tambah {section === "articles" ? "Artikel Baru" : "data"}
            </summary>
            <div className="pt-4">
              <Editor section={section} singleton={false} />
            </div>
          </details>

          {rows.length === 0 && <p className="text-sm text-muted-foreground">Belum ada data.</p>}

          <div className="space-y-3">
            {rows.map((row) => (
              <details key={String(row.id)} className="rounded-lg border bg-card p-4 shadow-2xs">
                <summary className="cursor-pointer font-semibold flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 truncate">
                    {section === "articles" && (
                      <span
                        className={`text-[11px] px-2 py-0.5 rounded font-mono font-medium ${
                          row.status === "published"
                            ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30"
                            : "bg-muted text-muted-foreground border"
                        }`}
                      >
                        {row.status === "published" ? "PUBLISHED" : "DRAFT"}
                      </span>
                    )}
                    <span className="truncate">{String(row.title ?? row.name ?? row.label ?? row.id)}</span>
                  </div>
                  {section === "articles" && Boolean(row.published_at) && (
                    <span className="text-xs text-muted-foreground font-normal shrink-0">
                      {new Date(String(row.published_at)).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  )}
                </summary>
                <div className="pt-4 border-t mt-4">
                  <Editor section={section} row={row} singleton={false} />
                </div>
              </details>
            ))}
          </div>
        </>
      )}
    </main>
  )
}
