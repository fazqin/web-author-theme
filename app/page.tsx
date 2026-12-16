import Link from "next/link"
import { Shell } from "@/components/public/shell"
import { HeroSection, Statement, TechStackSection, FeaturedProjects } from "@/components/public/home-motion"
import { BiodataAsteriskSection } from "@/components/public/BiodataAsteriskSection"
import { Footer } from "@/components/public/Footer"
import { getArticles, getContacts, getProfile, getProjects, getSiteSettings, getStack } from "@/lib/queries"

export const revalidate = 3600

export default async function Home() {
  const [profile, settings, projects, stack, contacts, articles] = await Promise.all([
    getProfile(),
    getSiteSettings(),
    getProjects(),
    getStack(),
    getContacts(),
    getArticles(),
  ])

  const statementText =
    (settings as any)?.hero_statement ||
    settings?.tagline ||
    "Turning complex data & AI capabilities into production-ready digital products."

  return (
    <Shell footer={false}>
      <div>
        <HeroSection profile={profile} settings={settings} projects={projects} />
      </div>
      <div className="mx-auto max-w-7xl px-5 sm:px-6 md:px-10">
        <Statement text={statementText} />
      </div>

      <TechStackSection stack={stack} />

      <div className="mx-auto max-w-7xl px-5 sm:px-6 md:px-10">
        <div>
          <FeaturedProjects
            projects={
              projects.filter((project) => project.is_featured).length > 0
                ? projects.filter((project) => project.is_featured)
                : projects
            }
          />
        </div>
      </div>

      <BiodataAsteriskSection profile={profile} />

      <div className="mx-auto max-w-7xl px-5 sm:px-6 md:px-10">
        <section className="border-b border-black/20 py-14 md:py-20">
          <div className="mb-6 md:mb-8 flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl">Tulisan terbaru</h2>
            <Link href="/articles" className="text-sm font-medium shrink-0 hover:underline">Semua artikel ↗</Link>
          </div>
          {articles.slice(0, 3).map((article) => (
            <Link key={article.id} href={`/articles/${article.slug}`} className="block border-t border-black/20 py-4 md:py-5 text-lg sm:text-xl md:text-2xl break-words">
              {article.title} ↗
            </Link>
          ))}
          {!articles.length && <p>Belum ada artikel.</p>}
        </section>
      </div>
      <Footer profile={profile} contacts={contacts} settings={settings} />
    </Shell>
  )
}
