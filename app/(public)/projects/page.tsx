import { getProjects } from "@/lib/queries"
import { ProjectsCatalog } from "@/components/public/projects-catalog"

export const metadata = { title: "Projects", alternates: { canonical: "/projects" } }

export default async function Projects({ searchParams }: { searchParams: Promise<{ tag?: string }> }) {
  const [projects, params] = await Promise.all([getProjects(), searchParams])
  return <ProjectsCatalog initialProjects={projects} initialTag={params?.tag} />
}

