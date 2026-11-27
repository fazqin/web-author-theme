"use client"

import React, { useState, useEffect } from "react"

export const SKILLICONS_MAP: Record<string, string> = {
  python: "py",
  r: "r",
  pytorch: "pytorch",
  tensorflow: "tensorflow",
  opencv: "opencv",
  postgres: "postgres",
  postgresql: "postgres",
  mysql: "mysql",
  mongodb: "mongodb",
  supabase: "supabase",
  docker: "docker",
  git: "git",
  github: "github",
  aws: "aws",
  gcp: "gcp",
  typescript: "ts",
  ts: "ts",
  javascript: "js",
  js: "js",
  react: "react",
  "next.js": "nextjs",
  nextjs: "nextjs",
  vite: "vite",
  tailwind: "tailwind",
  tailwindcss: "tailwind",
  "tailwind css": "tailwind",
  "node.js": "nodejs",
  nodejs: "nodejs",
  fastapi: "fastapi",
  flask: "flask",
  django: "django",
  go: "go",
  golang: "go",
  rust: "rust",
  "c++": "cpp",
  cpp: "cpp",
  "c#": "cs",
  csharp: "cs",
  unity: "unity",
  figma: "figma",
  vercel: "vercel",
  cloudflare: "cloudflare",
  linux: "linux",
  vscode: "vscode",
}

export const SIMPLEICONS_ALIASES: Record<string, string> = {
  "scikit-learn": "scikitlearn",
  sklearn: "scikitlearn",
  "hugging face": "huggingface",
  huggingface: "huggingface",
  "power bi": "powerbi",
  "google colab": "googlecolab",
  colab: "googlecolab",
  "apache spark": "apachespark",
  spark: "apachespark",
  "apache airflow": "apacheairflow",
  airflow: "apacheairflow",
}

export interface ResolvedTechIcon {
  provider: "skillicons" | "simpleicons"
  slug: string
  storageSlug: string
  url: string
}

export function resolveTechIcon(
  name: string,
  savedSlug?: string | null,
  color = "F2EDE4"
): ResolvedTechIcon {
  const trimmedSlug = (savedSlug || "").trim()

  // 1. Explicit storage prefix sk:
  if (trimmedSlug.startsWith("sk:")) {
    const slug = trimmedSlug.slice(3).toLowerCase()
    return {
      provider: "skillicons",
      slug,
      storageSlug: `sk:${slug}`,
      url: `https://skillicons.dev/icons?i=${slug}&theme=dark`,
    }
  }

  // 2. Explicit storage prefix si:
  if (trimmedSlug.startsWith("si:")) {
    const slug = trimmedSlug.slice(3).toLowerCase()
    return {
      provider: "simpleicons",
      slug,
      storageSlug: `si:${slug}`,
      url: `https://cdn.simpleicons.org/${slug}/${color}`,
    }
  }

  // 3. Legacy savedSlug without prefix
  if (trimmedSlug) {
    const lowerSlug = trimmedSlug.toLowerCase()
    const cleanSlug = lowerSlug.replace(/[^a-z0-9-]/g, "")
    if (Object.values(SKILLICONS_MAP).includes(cleanSlug)) {
      return {
        provider: "skillicons",
        slug: cleanSlug,
        storageSlug: `sk:${cleanSlug}`,
        url: `https://skillicons.dev/icons?i=${cleanSlug}&theme=dark`,
      }
    }
    return {
      provider: "simpleicons",
      slug: cleanSlug,
      storageSlug: `si:${cleanSlug}`,
      url: `https://cdn.simpleicons.org/${cleanSlug}/${color}`,
    }
  }

  // 4. Auto-resolve from name
  const cleanName = (name || "").trim().toLowerCase()

  // A. Check SKILLICONS_MAP
  if (SKILLICONS_MAP[cleanName]) {
    const slug = SKILLICONS_MAP[cleanName]
    return {
      provider: "skillicons",
      slug,
      storageSlug: `sk:${slug}`,
      url: `https://skillicons.dev/icons?i=${slug}&theme=dark`,
    }
  }

  // B. Check SIMPLEICONS_ALIASES or normalize clean string
  let slug = SIMPLEICONS_ALIASES[cleanName]
  if (!slug) {
    slug = cleanName.replace(/[^a-z0-9]/g, "")
  }

  return {
    provider: "simpleicons",
    slug,
    storageSlug: `si:${slug}`,
    url: `https://cdn.simpleicons.org/${slug}/${color}`,
  }
}

export function getInitials(name: string): string {
  const words = (name || "").trim().split(/\s+/).filter(Boolean)
  if (words.length >= 2) {
    return (words[0][0] + words[1][0]).toUpperCase()
  }
  if (words.length === 1 && words[0].length >= 2) {
    return words[0].slice(0, 2).toUpperCase()
  }
  return ((name || "").trim().slice(0, 2) || "TS").toUpperCase()
}

export interface TechIconBadgeProps {
  name: string
  savedSlug?: string | null
  customUrl?: string | null
  color?: string
  className?: string
}

export function TechIconBadge({
  name,
  savedSlug,
  customUrl,
  color = "F2EDE4",
  className = "",
}: TechIconBadgeProps) {
  const [hasError, setHasError] = useState(false)

  // Reset error when identity changes
  useEffect(() => {
    setHasError(false)
  }, [name, savedSlug, customUrl])

  const initials = getInitials(name)
  const isDarkColor = color === "252525" || color === "000000"
  const monogramBorderClass = isDarkColor
    ? "border-[#252525]/20 bg-[#252525]/10 text-[#252525]"
    : "border-current/20 bg-current/10"
  const simpleIconsBoxClass = isDarkColor
    ? "border-[#252525]/15 bg-[#252525]/5"
    : "border-white/15 bg-white/5"

  // Custom uploaded or linked icon image
  if (customUrl && customUrl.trim() !== "") {
    if (hasError) {
      return React.createElement(
        "div",
        {
          className: `flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] border ${monogramBorderClass} font-mono text-xs font-bold tracking-tight ${className}`,
          title: name,
        },
        initials
      )
    }

    return React.createElement("img", {
      src: customUrl,
      alt: name,
      "aria-hidden": "true",
      loading: "lazy",
      onError: () => setHasError(true),
      className: `h-9 w-9 shrink-0 object-contain ${className}`,
    })
  }

  const resolved = resolveTechIcon(name, savedSlug, color)

  if (hasError || !resolved.slug) {
    return React.createElement(
      "div",
      {
        className: `flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] border ${monogramBorderClass} font-mono text-xs font-bold tracking-tight ${className}`,
        title: name,
      },
      initials
    )
  }

  if (resolved.provider === "skillicons") {
    return React.createElement("img", {
      src: resolved.url,
      alt: name,
      "aria-hidden": "true",
      loading: "lazy",
      onError: () => setHasError(true),
      className: `h-9 w-9 shrink-0 object-contain ${className}`,
    })
  }

  // Simple Icons in uniform 36x36 (w-9 h-9) rounded container with border
  return React.createElement(
    "div",
    {
      className: `flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] border ${simpleIconsBoxClass} ${className}`,
      title: name,
    },
    React.createElement("img", {
      src: resolved.url,
      alt: name,
      "aria-hidden": "true",
      loading: "lazy",
      onError: () => setHasError(true),
      className: "h-6 w-6 object-contain",
    })
  )
}
