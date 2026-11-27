import { getArticles, getSiteSettings } from "@/lib/queries"
import { siteUrl } from "@/lib/site"
export const revalidate = 3600
const xml = (value: string) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&apos;")
export async function GET() {
  const [articles, settings] = await Promise.all([getArticles(), getSiteSettings()])
  const items = articles.map((a) => `<item><title>${xml(a.title)}</title><link>${xml(`${siteUrl}/articles/${a.slug}`)}</link><guid>${xml(`${siteUrl}/articles/${a.slug}`)}</guid><description>${xml(a.excerpt || "")}</description><pubDate>${new Date(a.published_at!).toUTCString()}</pubDate></item>`).join("")
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${xml(settings?.site_name || "Portofolio")}</title><link>${xml(siteUrl)}</link><description>${xml(settings?.meta_description || "Artikel terbaru")}</description>${items}</channel></rss>`, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } })
}
