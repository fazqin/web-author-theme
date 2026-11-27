import Image from "next/image"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { getArticles } from "@/lib/queries"
import { siteUrl } from "@/lib/site"
import { Markdown } from "@/components/public/markdown"

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const article = (await getArticles()).find((a) => a.slug === slug)
  if (!article) return {}
  return { title: article.seo_title || article.title, description: article.seo_description || article.excerpt, alternates: { canonical: `/articles/${article.slug}` }, openGraph: { type: "article", title: article.seo_title || article.title, description: article.seo_description || article.excerpt || undefined, images: article.cover_url ? [{ url: article.cover_url, alt: article.cover_alt || article.title }] : [] } }
}
export default async function Article({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const articles = await getArticles()
  const article = articles.find((a) => a.slug === slug)
  if (!article) notFound()
  const related = articles.filter((a) => a.id !== article.id && a.tags.some((tag) => article.tags.includes(tag))).slice(0, 3)
  const json = { "@context": "https://schema.org", "@type": "BlogPosting", headline: article.title, description: article.excerpt, datePublished: article.published_at, dateModified: article.updated_at, mainEntityOfPage: `${siteUrl}/articles/${article.slug}`, ...(article.cover_url ? { image: article.cover_url } : {}) }
  return <article className="mx-auto max-w-3xl px-6 pt-28 md:pt-36 pb-20"><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(json).replace(/</g, "\\u003c") }} /><Link href="/articles" className="text-sm">← Semua artikel</Link><h1 className="mt-8 font-display text-5xl md:text-7xl">{article.title}</h1><p className="mt-6 text-sm text-black/60">{article.published_at && new Date(article.published_at).toLocaleDateString("id-ID", { dateStyle: "long", timeZone: "UTC" })} {article.reading_minutes && `· ${article.reading_minutes} menit baca`}</p>{article.cover_url && <Image unoptimized width={1600} height={1000} src={article.cover_url} alt={article.cover_alt || article.title} className="my-10 w-full" />}<div className="mt-12"><Markdown>{article.content_md}</Markdown></div>{related.length > 0 && <aside className="mt-20 border-t border-black/20 pt-8"><h2 className="font-display text-3xl">Artikel terkait</h2>{related.map((a) => <Link className="mt-4 block underline" key={a.id} href={`/articles/${a.slug}`}>{a.title}</Link>)}</aside>}</article>
}
