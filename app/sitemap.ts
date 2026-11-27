import type { MetadataRoute } from "next"
import { getArticles } from "@/lib/queries"
import { siteUrl } from "@/lib/site"

export const revalidate = 3600
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const articles = await getArticles()
  return [{ url: siteUrl }, { url: `${siteUrl}/projects` }, { url: `${siteUrl}/articles` }, ...articles.map((a) => ({ url: `${siteUrl}/articles/${a.slug}`, lastModified: a.updated_at }))]
}
