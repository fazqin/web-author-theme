"use client"

import { useState, useMemo } from "react"
import Image from "next/image"
import { motion, AnimatePresence } from "motion/react"
import type { Tables } from "@/src/types/database"

interface ProjectsCatalogProps {
  initialProjects: Tables<"projects">[]
  initialTag?: string
}

export function ProjectsCatalog({ initialProjects, initialTag }: ProjectsCatalogProps) {
  // Build case-insensitively normalized & deduplicated categories
  const categories = useMemo(() => {
    const map = new Map<string, { label: string; count: number }>()

    initialProjects.forEach((project) => {
      project.tags?.forEach((rawTag) => {
        const trimmed = rawTag.trim()
        if (!trimmed) return
        const lower = trimmed.toLowerCase()
        const existing = map.get(lower)
        if (!existing) {
          map.set(lower, { label: trimmed, count: 1 })
        } else {
          existing.count += 1
          // Preserve proper casing (e.g., prefer "JavaScript" over "javascript")
          if (/[A-Z]/.test(trimmed) && !/[A-Z]/.test(existing.label)) {
            existing.label = trimmed
          }
        }
      })
    })

    const sortedCategories = Array.from(map.entries())
      .map(([key, val]) => ({ key, label: val.label, count: val.count }))
      .sort((a, b) => a.label.localeCompare(b.label))

    return [
      { key: "all", label: "All projects", count: initialProjects.length },
      ...sortedCategories,
    ]
  }, [initialProjects])

  // Determine initial active category from URL query if present
  const defaultCategory = useMemo(() => {
    if (!initialTag) return "all"
    const lower = initialTag.trim().toLowerCase()
    const found = categories.find((c) => c.key === lower)
    return found ? found.key : "all"
  }, [initialTag, categories])

  const [activeCategory, setActiveCategory] = useState<string>(defaultCategory)

  // Filter projects based on active category
  const filteredProjects = useMemo(() => {
    if (activeCategory === "all") return initialProjects
    return initialProjects.filter((project) =>
      project.tags?.some((t) => t.trim().toLowerCase() === activeCategory)
    )
  }, [initialProjects, activeCategory])

  return (
    <div className="mx-auto max-w-7xl px-5 sm:px-6 md:px-10 pt-24 sm:pt-28 md:pt-36 pb-16 md:pb-24 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
      {/* Kolom Kiri (lg:col-span-4 lg:sticky lg:top-28) */}
      <div className="lg:col-span-4 lg:sticky lg:top-28 space-y-6 md:space-y-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#a8442d] mb-3">
            Portfolio / 01
          </p>
          <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-[#252525]">
            Projects<span className="text-[#a8442d]">.</span>
          </h1>
          <p className="mt-3 text-sm text-[#252525]/70 max-w-sm leading-relaxed">
            Kumpulan proyek terpilih dalam rekayasa data, machine learning, dan arsitektur sistem produksi.
          </p>
        </div>

        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#252525]/70 mb-4">
            FILTER BY CATEGORY
          </p>
          <div className="grid grid-cols-2 gap-2">
            {categories.map((cat) => {
              const isActive = activeCategory === cat.key
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => setActiveCategory(cat.key)}
                  className={`rounded-[4px] px-3.5 py-2.5 text-left text-xs md:text-[13px] font-medium transition-colors duration-200 ${
                    isActive
                      ? "bg-[#252525] text-[#F2EDE4]"
                      : "bg-[#E6E0D5] text-[#252525] hover:bg-[#DCD5C8]"
                  }`}
                >
                  <span className="block truncate">{cat.label}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Area Kanan (lg:col-span-8) */}
      <div className="lg:col-span-8">
        <motion.div
          layout
          className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-10"
        >
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project, index) => {
              const primaryTag = project.tags && project.tags.length > 0 ? project.tags[0] : "Project"
              const projectHref = project.demo_url || project.repo_url || undefined

              return (
                <motion.article
                  key={project.id}
                  layout
                  initial={{ opacity: 0, y: 32 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{
                    duration: 0.42,
                    ease: [0.22, 1, 0.36, 1],
                    delay: Math.min(index * 0.04, 0.24),
                  }}
                  className="group flex flex-col"
                >
                  {/* Thumbnail Rasio Tinggi aspect-[4/5] */}
                  <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[6px] bg-[#E6E0D5]">
                    {project.cover_url ? (
                      <Image
                        unoptimized
                        fill
                        sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                        src={project.cover_url}
                        alt={`Cover ${project.title}`}
                        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                        priority={index < 4}
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-[#ded7cb] text-[#252525]/30 text-xs font-mono">
                        No preview
                      </div>
                    )}

                    {/* Floating Badge Kiri Atas: Primary Tag */}
                    <div className="absolute top-3 left-3 z-10 max-w-[calc(100%-5.5rem)] pointer-events-none">
                      <span className="inline-block max-w-full truncate rounded-[4px] bg-[#252525]/85 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#F2EDE4] backdrop-blur-md shadow-xs">
                        {primaryTag}
                      </span>
                    </div>

                    {/* Floating Badges Kanan Atas: Demo / Repo */}
                    {(project.demo_url || project.repo_url) && (
                      <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
                        {project.demo_url && (
                          <a
                            href={project.demo_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Live Demo ↗"
                            aria-label={`Live Demo ${project.title}`}
                            className="flex h-7 w-7 items-center justify-center rounded-[4px] bg-[#252525]/85 text-[#F2EDE4] backdrop-blur-md shadow-xs transition-all hover:bg-[#252525] hover:scale-105"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <span className="text-xs font-bold leading-none">↗</span>
                          </a>
                        )}
                        {project.repo_url && (
                          <a
                            href={project.repo_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Repository ↗"
                            aria-label={`Repository ${project.title}`}
                            className="flex h-7 w-7 items-center justify-center rounded-[4px] bg-[#252525]/85 text-[#F2EDE4] backdrop-blur-md shadow-xs transition-all hover:bg-[#252525] hover:scale-105"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24">
                              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
                            </svg>
                          </a>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Judul Proyek di Bawah Gambar */}
                  <div className="mt-3 min-w-0 break-words">
                    {projectHref ? (
                      <a
                        href={projectHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block group-hover:opacity-75 transition-opacity"
                      >
                        <h2 className="text-base md:text-lg font-semibold text-[#252525]">
                          {project.title}
                        </h2>
                      </a>
                    ) : (
                      <h2 className="text-base md:text-lg font-semibold text-[#252525] group-hover:opacity-75 transition-opacity">
                        {project.title}
                      </h2>
                    )}
                    {project.summary && (
                      <p className="mt-1 text-xs text-[#252525]/70 line-clamp-2 leading-relaxed">
                        {project.summary}
                      </p>
                    )}
                    {project.tags && project.tags.length > 0 && (
                      <p className="mt-2 text-[11px] font-medium text-[#a8442d]">
                        {project.tags.join(" • ")}
                      </p>
                    )}
                  </div>
                </motion.article>
              )
            })}
          </AnimatePresence>
        </motion.div>

        {filteredProjects.length === 0 && (
          <div className="py-24 text-center">
            <p className="text-sm text-[#252525]/60">
              Belum ada project untuk kategori ini.
            </p>
            <button
              type="button"
              onClick={() => setActiveCategory("all")}
              className="mt-4 rounded-[4px] bg-[#252525] px-4 py-2 text-xs font-semibold text-[#F2EDE4] transition-colors hover:bg-[#4A4946]"
            >
              Tampilkan Semua Project
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
