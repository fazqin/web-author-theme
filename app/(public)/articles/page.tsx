import Link from "next/link"
import { getArticles } from "@/lib/queries"

export const metadata = { title: "Artikel", alternates: { canonical: "/articles" } }
export default async function Articles({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const [articles, query] = await Promise.all([getArticles(), searchParams])
  const requested = Number(query.page ?? 1)
  const page = Number.isSafeInteger(requested) && requested > 0 ? Math.min(requested, Math.max(1, Math.ceil(articles.length / 8))) : 1
  return <div className="mx-auto max-w-5xl px-5 sm:px-6 pt-24 sm:pt-28 md:pt-36 pb-16 md:pb-20"><p className="text-sm uppercase tracking-widest text-[#a8442d]">Jurnal / 02</p><h1 className="mt-4 sm:mt-6 font-display text-4xl sm:text-6xl md:text-8xl">Catatan &amp; ide<span className="text-[#a8442d]">.</span></h1><div className="mt-10 md:mt-16">{articles.slice((page - 1) * 8, page * 8).map((a) => <article key={a.id} className="grid gap-3 border-t border-black/30 py-6 md:py-7 md:grid-cols-4"><p className="text-sm">{a.published_at && new Date(a.published_at).toLocaleDateString("id-ID", { dateStyle: "long", timeZone: "UTC" })}</p><div className="md:col-span-3 min-w-0"><Link href={`/articles/${a.slug}`} className="block font-display text-2xl sm:text-3xl hover:underline break-words">{a.title} ↗</Link><p className="mt-3 text-black/70 break-words">{a.excerpt}</p><p className="mt-3 text-sm text-[#a8442d] break-words">{a.tags.join(" / ")}</p></div></article>)}{!articles.length && <p>Belum ada artikel yang dipublikasikan.</p>}</div><nav aria-label="Paginasi artikel" className="mt-8 flex flex-wrap gap-6">{page > 1 && <Link href={`/articles?page=${page - 1}`}>← Sebelumnya</Link>}{page * 8 < articles.length && <Link href={`/articles?page=${page + 1}`}>Berikutnya →</Link>}</nav></div>
}
