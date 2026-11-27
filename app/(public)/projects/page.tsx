import Image from "next/image"
import { getProjects } from "@/lib/queries"

export const metadata = { title: "Projects", alternates: { canonical: "/projects" } }
export default async function Projects({ searchParams }: { searchParams: Promise<{ tag?: string }> }) {
  const [projects, { tag }] = await Promise.all([getProjects(), searchParams])
  const tags = [...new Set(projects.flatMap((p) => p.tags))].sort()
  const filtered = tag ? projects.filter((p) => p.tags.includes(tag)) : projects
  return <div className="mx-auto max-w-7xl px-6 py-20"><p className="text-sm uppercase tracking-widest text-[#a8442d]">Portfolio / 01</p><h1 className="mt-6 font-display text-6xl md:text-8xl">Selected projects<span className="text-[#a8442d]">.</span></h1><nav aria-label="Filter project" className="my-12 flex flex-wrap gap-3"><a className="rounded-full border border-black/30 px-4 py-2" href="/projects">Semua</a>{tags.map((t) => <a key={t} href={`/projects?tag=${encodeURIComponent(t)}`} aria-current={tag === t ? "page" : undefined} className="rounded-full border border-black/30 px-4 py-2 aria-[current=page]:bg-black aria-[current=page]:text-white">{t}</a>)}</nav><div className="grid gap-10 md:grid-cols-2">{filtered.map((p) => <article key={p.id} className="border-t border-black/30 pt-5">{p.cover_url && <Image unoptimized width={1600} height={1000} src={p.cover_url} alt={`Cover ${p.title}`} className="mb-5 aspect-[16/10] w-full object-cover" />}<p className="text-sm text-[#a8442d]">{p.tags.join(" / ")}</p><h2 className="mt-3 font-display text-3xl">{p.title}</h2><p className="mt-3">{p.summary}</p><div className="mt-4 flex gap-4">{p.demo_url && <a href={p.demo_url} className="underline">Demo ↗</a>}{p.repo_url && <a href={p.repo_url} className="underline">Repository ↗</a>}</div></article>)}</div>{!filtered.length && <p>Belum ada project untuk ditampilkan.</p>}</div>
}
