"use client"

import Image from "next/image"
import Link from "next/link"
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react"
import { useEffect, useRef, useState } from "react"
import type { Tables } from "@/src/types/database"
import { TechIconBadge } from "@/lib/tech-icons"
import { HeroCat3D } from "./hero-cat-3d"
import { TechGecko3D } from "./tech-gecko-3d"

function smoothstep(t: number) {
  return t * t * (3 - 2 * t)
}

export function HeroMedia({
  video,
  name,
}: {
  video?: string | null | undefined
  name?: string
  scrollYProgress?: MotionValue<number>
}) {
  const [videoError, setVideoError] = useState(false)
  const mediaUrl = video?.trim() || "/FazaQin-Hero.png"
  const isVideo = Boolean(
    video?.trim() && !/\.(jpg|jpeg|png|webp|gif|avif|svg)(\?.*)?$/i.test(video.trim())
  ) || /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(mediaUrl)

  return (
    <div className="relative aspect-[16/10] w-[220px] sm:w-[260px] md:w-[300px] overflow-hidden rounded-[8px] bg-[#252525] shadow-xl select-none">
      {isVideo && !videoError ? (
        <video
          src={mediaUrl}
          autoPlay
          loop
          muted
          playsInline
          disablePictureInPicture
          controls={false}
          onError={() => setVideoError(true)}
          className="w-full h-full object-cover pointer-events-none select-none"
        />
      ) : (
        <img
          src={mediaUrl}
          alt={name || "Project Showcase"}
          className="w-full h-full object-cover pointer-events-none select-none"
        />
      )}
    </div>
  )
}

export function HeroSection({
  profile,
  settings,
  projects = [],
}: {
  profile: Tables<"profile"> | null
  settings: Tables<"site_settings"> | null
  projects?: Tables<"projects">[]
}) {
  const runwayRef = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()

  const { scrollYProgress } = useScroll({
    target: runwayRef,
    offset: ["start start", "end end"],
  })

  // Damping scroll wheel steps into buttery smooth liquid momentum
  const springProgress = useSpring(scrollYProgress, {
    stiffness: 95,
    damping: 26,
    mass: 0.5,
    restDelta: 0.0005,
  })

  const progress = reduced ? scrollYProgress : springProgress

  const featuredProject = projects?.find((p) => p.is_featured) || projects?.[0]
  const rawVideo =
    settings?.hero_video_url?.trim() ||
    (settings as any)?.hero_media_url?.trim()

  // Sumber video utama dari settings, dengan fallback cover project unggulan / mockup showcase (tanpa avatar)
  const mediaUrl = rawVideo || featuredProject?.cover_url || "/FazaQin-Hero.png"
  const isVideo = Boolean(
    rawVideo && !/\.(jpg|jpeg|png|webp|gif|avif|svg)(\?.*)?$/i.test(rawVideo)
  ) || /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(mediaUrl)

  const name = profile?.full_name || settings?.site_name || "Portofolio"
  const headline = profile?.headline || "Data & ML Engineer"

  const rawBio = profile?.short_bio || settings?.tagline || ""
  const isIndustrialBio = rawBio.toLowerCase().includes("experienced in managing data")
  const bioSingkat = !isIndustrialBio && rawBio.trim() ? rawBio : "Build anything with data."

  const [mediaAspect, setMediaAspect] = useState<number>(16 / 9)
  const [videoError, setVideoError] = useState(false)
  const [initW, setInitW] = useState(320)
  const [initH, setInitH] = useState(180)
  const [padRight, setPadRight] = useState(40)

  useEffect(() => {
    const handleResize = () => {
      const w = window.innerWidth
      const aspect = mediaAspect > 0 ? mediaAspect : 16 / 9
      if (w < 640) {
        const targetW = w < 380 ? Math.min(200, Math.round(w * 0.56)) : 230
        setInitW(targetW)
        setInitH(Math.round(targetW / aspect))
        setPadRight(20)
      } else if (w < 768) {
        setInitW(280)
        setInitH(Math.round(280 / aspect))
        setPadRight(24)
      } else {
        const h = window.innerHeight
        const maxH = h <= 768 ? 170 : 190
        const targetW = Math.min(340, Math.round(maxH * aspect))
        setInitW(targetW)
        setInitH(Math.round(targetW / aspect))
        setPadRight(40)
      }
    }
    handleResize()
    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [mediaAspect])

  // Fase 1: progress 0 -> 0.8 (lebih panjang dan tenang, ~76vh scroll travel)
  // Headline naik dan fade-out perlahan
  const headlineY = useTransform(progress, [0, 0.6], [0, -100], { clamp: true })
  const headlineOpacity = useTransform(progress, [0, 0.45], [1, 0], { clamp: true })

  // Kucing 3D di atas wordmark Faza Qinthoro:
  // p = 0 -> 0.25: memudar halus (1 -> 0) dan turun sedikit (0 -> 40px) sebelum media card membesar
  const catOpacity = useTransform(progress, [0, 0.25], [1, 0], { clamp: true })
  const catY = useTransform(progress, [0, 0.25], [0, 40], { clamp: true })

  // Fase 2: progress 0.8 -> 1.0
  // Pergeseran halus di akhir scroll runway agar menyambung presisi ke paragraf statement
  const fase2Y = useTransform(progress, (p: number) => {
    if (p <= 0.8) return "0dvh"
    const rawC = Math.min(Math.max((p - 0.8) / 0.2, 0), 1)
    const c = smoothstep(rawC)
    const vh = -6 * c
    return `${vh.toFixed(2)}dvh`
  })

  const WORDMARK_VW = 10.5

  // Wordmark FAZA QINTHORO (z-10):
  // Posisi awal (p = 0): calc(100dvh - 10.5vw - 24px)
  // Fase 1 (0 -> 0.8): bergerak naik dengan smoothstep easing ke top: 84px
  const wordmarkTop = useTransform(progress, (p: number) => {
    const rawC = Math.min(Math.max(p / 0.8, 0), 1)
    const c = smoothstep(rawC)
    const vh = 100 * (1 - c)
    const vw = -WORDMARK_VW * (1 - c)
    const px = -24 * (1 - c) + 84 * c
    const vwStr = vw >= 0 ? `+ ${vw.toFixed(2)}vw` : `- ${Math.abs(vw).toFixed(2)}vw`
    const pxStr = px >= 0 ? `+ ${px.toFixed(2)}px` : `- ${Math.abs(px).toFixed(2)}px`
    return `calc(${vh.toFixed(2)}dvh ${vwStr} ${pxStr})`
  })

  // Media Card X (left: 50%):
  // Posisi awal (p = 0): di pojok kanan bawah sejajar padding container (calc(50vw - 100% - padRight))
  // Fase 1 (0 -> 0.8): bergeser mulus dengan easing ke tengah horizontal (-50%)
  const mediaX = useTransform(progress, (p: number) => {
    const rawC = Math.min(Math.max(p / 0.8, 0), 1)
    const c = smoothstep(rawC)
    const vw = 50 * (1 - c)
    const pct = -100 + 50 * c
    const px = -padRight * (1 - c)
    const pctStr = pct >= 0 ? `+ ${pct.toFixed(2)}%` : `- ${Math.abs(pct).toFixed(2)}%`
    const pxStr = px >= 0 ? `+ ${px.toFixed(2)}px` : `- ${Math.abs(px).toFixed(2)}px`
    return `calc(${vw.toFixed(2)}vw ${pctStr} ${pxStr})`
  })

  // Media Card Width:
  // Melebar responsif dari initW -> 90vw (dibatasi maxWStyle) dengan smooth easing
  const mediaWidth = useTransform(progress, (p: number) => {
    const rawC = Math.min(Math.max(p / 0.8, 0), 1)
    const c = smoothstep(rawC)
    const vw = 90 * c
    const px = initW * (1 - c)
    return `calc(${vw.toFixed(2)}vw + ${px.toFixed(2)}px)`
  })

  // Media Card Top (z-20):
  // Posisi awal (p = 0): tepat di atas batas atas wordmark Faza Qinthoro (+16px gap): calc(100vh - 10.5vw - 24px - initH - 16px)
  // Fase 1 (0 -> 0.8): bergerak dan berhenti dengan smooth deceleration tepat di bawah wordmark Faza Qinthoro
  const mediaTop = useTransform(progress, (p: number) => {
    const rawC = Math.min(Math.max(p / 0.8, 0), 1)
    const c = smoothstep(rawC)
    const vh = 100 * (1 - c)
    const vw = WORDMARK_VW * (2 * c - 1)
    const px = -(initH + 40) * (1 - c) + (84 + 24) * c
    const vwStr = vw >= 0 ? `+ ${vw.toFixed(2)}vw` : `- ${Math.abs(vw).toFixed(2)}vw`
    const pxStr = px >= 0 ? `+ ${px.toFixed(2)}px` : `- ${Math.abs(px).toFixed(2)}px`
    return `calc(${vh.toFixed(2)}dvh ${vwStr} ${pxStr})`
  })

  const targetAspect = mediaAspect > 0 ? mediaAspect : 16 / 9
  const maxWStyle = `min(90vw, calc(62dvh * ${targetAspect.toFixed(3)}), 1260px)`

  return (
    <div ref={runwayRef} className="relative h-[195vh]">
      <div className="sticky top-0 h-dvh w-full overflow-hidden bg-[#F2EDE4]">
        {/* 1. Headline & Bio Singkat di Kiri Atas */}
        <motion.div
          style={reduced ? undefined : { y: headlineY, opacity: headlineOpacity }}
          className="absolute left-5 right-5 top-[88px] z-20 max-w-2xl sm:left-6 sm:right-auto sm:top-[116px] md:left-10 md:top-[132px] lg:top-[138px] lg:max-w-3xl"
        >
          <div className="font-display tracking-tight">
            <h1 className="text-3xl font-semibold leading-[1.08] text-[#252525] sm:text-5xl md:text-[52px] lg:text-[58px]">
              {headline}
            </h1>
            <p className="mt-2 text-lg font-normal leading-snug text-[#252525]/80 sm:mt-2.5 sm:text-[26px] md:text-[30px] lg:mt-3 lg:text-[34px]">
              {bioSingkat}
            </p>
          </div>
        </motion.div>

        {/* Kucing 3D Interaktif di Atas Wordmark (z-20) */}
        <motion.div
          style={
            reduced
              ? { opacity: 1 }
              : { opacity: catOpacity, y: catY }
          }
          className="pointer-events-auto absolute bottom-[calc(10.5vw+16px)] left-8 z-20 hidden h-[170px] w-[170px] sm:left-12 sm:block md:left-20 md:h-[220px] md:w-[220px] lg:left-[13vw]"
        >
          <HeroCat3D className="h-full w-full" />
        </motion.div>

        {/* 2. Full-Width Giant Wordmark (Faza Qinthoro) - layer z-10 */}
        <motion.div
          style={
            reduced
              ? { top: "84px" }
              : { top: wordmarkTop, y: fase2Y }
          }
          className="absolute inset-x-0 z-10 select-none pointer-events-none px-4 sm:px-6 md:px-10"
        >
          <div className="w-full text-center font-['Author',sans-serif] font-bold tracking-tight text-[#252525] text-[9.8vw] sm:text-[10.5vw] leading-none whitespace-nowrap">
            <span>Faza </span>
            <span>Qinth</span>
            <span className="relative inline-flex items-center justify-center">
              <span>o</span>
              <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <img
                  src="/logo-Asterisc.svg"
                  alt=""
                  aria-hidden="true"
                  className="h-[30%] w-[30%] object-contain translate-y-[28%]"
                />
              </span>
            </span>
            <span>r</span>
            <span className="relative inline-flex items-center justify-center">
              <span>o</span>
              <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <img
                  src="/logo-Asterisc.svg"
                  alt=""
                  aria-hidden="true"
                  className="h-[30%] w-[30%] object-contain translate-y-[28%]"
                />
              </span>
            </span>
          </div>
        </motion.div>

        {/* 3. Media Card Container - layer z-20 (di atas layer tulisan), berhenti tepat di bawah wordmark */}
        <motion.div
          style={
            reduced
              ? {
                  top: "calc(84px + 10.5vw + 24px)",
                  x: "-50%",
                  width: maxWStyle,
                  maxWidth: maxWStyle,
                  maxHeight: "62dvh",
                  aspectRatio: `${targetAspect}`,
                }
              : {
                  top: mediaTop,
                  y: fase2Y,
                  x: mediaX,
                  width: mediaWidth,
                  maxWidth: maxWStyle,
                  maxHeight: "62dvh",
                  aspectRatio: `${targetAspect}`,
                }
          }
          className="pointer-events-none absolute left-1/2 z-20 overflow-hidden rounded-[8px] bg-[#252525] shadow-xl select-none"
        >
          {isVideo && !videoError ? (
            <video
              src={mediaUrl}
              autoPlay
              loop
              muted
              playsInline
              disablePictureInPicture
              controls={false}
              onError={() => setVideoError(true)}
              onLoadedMetadata={(e) => {
                const v = e.currentTarget
                if (v.videoWidth && v.videoHeight) {
                  setMediaAspect(v.videoWidth / v.videoHeight)
                }
              }}
              className="w-full h-full object-cover pointer-events-none select-none"
            />
          ) : (
            <img
              src={featuredProject?.cover_url || "/FazaQin-Hero.png"}
              alt="Project Showcase"
              onLoad={(e) => {
                const img = e.currentTarget
                if (img.naturalWidth && img.naturalHeight) {
                  setMediaAspect(img.naturalWidth / img.naturalHeight)
                }
              }}
              className="w-full h-full object-cover pointer-events-none select-none"
            />
          )}
        </motion.div>
      </div>
    </div>
  )
}

function StatementWord({
  word,
  progress,
  range,
  reduced,
}: {
  word: string
  progress: MotionValue<number>
  range: [number, number]
  reduced: boolean | null
}) {
  const [start, end] = range
  const mid = start + (end - start) * 0.5

  const opacity = useTransform(progress, [start, end], [0.55, 1], {
    clamp: true,
  })
  const color = useTransform(
    progress,
    [start, mid, end],
    ["#7A7A7A", "#5B5B5B", "#252525"],
    { clamp: true }
  )
  const filter = useTransform(progress, (p) => {
    return p >= end ? "none" : "url(#text-grain)"
  })

  if (reduced) {
    return (
      <span className="mr-[0.28em] inline-block text-[#252525]">
        {word}
      </span>
    )
  }

  return (
    <motion.span
      style={{
        opacity,
        color,
        filter,
      }}
      className="mr-[0.28em] inline-block will-change-[opacity,filter,color]"
    >
      {word}
    </motion.span>
  )
}

export function Statement({ text }: { text: string }) {
  const statementRef = useRef<HTMLParagraphElement>(null)
  const reduced = useReducedMotion()

  const { scrollYProgress } = useScroll({
    target: statementRef,
    offset: ["start 90%", "end 50%"],
  })

  const words = text.trim().split(/\s+/)
  const total = words.length

  return (
    <section className="pt-4 pb-14 md:pb-20" aria-label="Pernyataan">
      <svg
        className="pointer-events-none absolute h-0 w-0 overflow-hidden"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <filter id="text-grain" x="-20%" y="-30%" width="140%" height="160%">
            <feTurbulence
              type="turbulence"
              baseFrequency="0.38"
              numOctaves="1"
              seed="1"
              stitchTiles="stitch"
              result="noise"
            >
              {!reduced && (
                <animate
                  attributeName="seed"
                  values="1;2;3;4;5;6;7;8;9;10"
                  dur="2.2s"
                  calcMode="discrete"
                  repeatCount="indefinite"
                />
              )}
            </feTurbulence>
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="16" result="displaced" />
            <feComponentTransfer in="displaced">
              <feFuncA type="gamma" amplitude="0.95" exponent="1.35" />
            </feComponentTransfer>
          </filter>
        </defs>
      </svg>

      <p ref={statementRef} className="max-w-5xl font-display font-semibold tracking-tight text-3xl leading-tight sm:text-4xl md:text-6xl">
        <span className="sr-only">{text}</span>
        <span aria-hidden="true" className="block">
          {words.map((word, i) => {
            const start = (i / total) * 0.75
            const end = Math.min(1, start + 0.25)
            return (
              <StatementWord
                key={`${word}-${i}`}
                word={word}
                progress={scrollYProgress}
                range={[start, end]}
                reduced={reduced}
              />
            )
          })}
        </span>
      </p>
    </section>
  )
}

interface TechCategoryCard3DProps {
  group: {
    key: string
    label: string
    items: Tables<"tech_stack">[]
  }
  reduced?: boolean
  isMobile?: boolean
}

function TechCategoryCard3D({ group, reduced, isMobile }: TechCategoryCard3DProps) {
  const cardRef = useRef<HTMLDivElement>(null)

  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)

  const springX = useSpring(mouseX, { stiffness: 260, damping: 22, mass: 0.5 })
  const springY = useSpring(mouseY, { stiffness: 260, damping: 22, mass: 0.5 })

  const rotateX = useTransform(springY, [-0.5, 0.5], [6, -6])
  const rotateY = useTransform(springX, [-0.5, 0.5], [-6, 6])

  const disable3D = Boolean(reduced || isMobile)

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (disable3D || !cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width - 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5
    mouseX.set(x)
    mouseY.set(y)
  }

  const handleMouseLeave = () => {
    mouseX.set(0)
    mouseY.set(0)
  }

  return (
    <div style={{ perspective: 900 }} className="w-full">
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          transformStyle: "preserve-3d",
          rotateX: disable3D ? 0 : rotateX,
          rotateY: disable3D ? 0 : rotateY,
        }}
        whileHover={
          disable3D
            ? undefined
            : {
                y: -4,
                scale: 1.015,
                transition: { duration: 0.25, ease: "easeOut" },
              }
        }
        className="flex flex-col justify-between gap-4 rounded-xl bg-[rgb(242,237,228)] p-4 sm:p-5 md:gap-6 md:p-7 shadow-[0_14px_34px_rgba(0,0,0,0.42)] transition-shadow duration-300 hover:shadow-[0_24px_48px_rgba(0,0,0,0.58)] will-change-transform"
      >
        {/* Bagian Atas: Nama Kategori */}
        <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#252525]/65">
          {group.label}
        </span>

        {/* Bagian Bawah: Deretan Tech Horizontal */}
        <div className="flex flex-wrap items-end gap-4 sm:gap-5 md:gap-6">
          {group.items.map((item) => (
            <div
              key={item.id}
              className="flex min-w-[52px] sm:min-w-[56px] flex-col items-center gap-1.5 sm:gap-2"
            >
              <span className="text-center text-xs font-semibold leading-tight text-[#252525]">
                {item.name}
              </span>
              <TechIconBadge
                name={item.name}
                savedSlug={item.icon_slug}
                customUrl={item.icon_url}
                color="252525"
              />
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}

export function TechStackSection({ stack }: { stack: Tables<"tech_stack">[] }) {
  const techRef = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768)
    }
    checkMobile()
    window.addEventListener("resize", checkMobile)
    return () => window.removeEventListener("resize", checkMobile)
  }, [])

  const { scrollYProgress } = useScroll({
    target: techRef,
    offset: ["start 92%", "end end"],
  })

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 30,
    mass: 0.25,
  })

  const progress = reduced ? scrollYProgress : smoothProgress

  // Group items by category maintaining order
  const categoriesMap = new Map<string, { key: string; label: string; items: Tables<"tech_stack">[] }>()
  for (const item of stack) {
    const rawLabel = (item.category || "General").trim()
    const cleanKey = rawLabel.toLowerCase()
    if (!categoriesMap.has(cleanKey)) {
      categoriesMap.set(cleanKey, { key: cleanKey, label: rawLabel, items: [] })
    }
    categoriesMap.get(cleanKey)!.items.push(item)
  }
  const groupedCategories = Array.from(categoriesMap.values())

  // Kalibrasi keyframe clipPath:
  // 0.00: garis mulai dari margin kiri teks (inset 0% 95% 99.4% 5%)
  // 0.14: garis tuntas selebar layar lebih awal (inset 0% 0% 99.4% 0%)
  // 0.24: pita hitam tebal ~20% tinggi layar saat di area bawah-tengah viewport (inset 0% 0% 80% 0%)
  // 0.65: terbuka penuh 100dvh tepat saat menyentuh tepi atas layar (inset 0% 0% 0% 0%)
  // 1.00: terkunci penuh selama dwell scroll (inset 0% 0% 0% 0%)
  const curtainClip = useTransform(
    progress,
    [0, 0.14, 0.24, 0.65, 1],
    [
      "inset(0% 95% 99.4% 5%)",
      "inset(0% 0% 99.4% 0%)",
      "inset(0% 0% 80% 0%)",
      "inset(0% 0% 0% 0%)",
      "inset(0% 0% 0% 0%)",
    ],
    { clamp: true }
  )

  return (
    <section ref={techRef} className="relative w-full md:h-[175vh]" aria-label="Tech Stack">
      <div className="w-full md:sticky md:top-0 md:h-dvh md:overflow-hidden">
        {/* Kontainer Gelap Tunggal (Garis + Tirai Gelap Full-Bleed 100dvh) */}
        <motion.div
          style={
            reduced || isMobile
              ? undefined
              : { clipPath: curtainClip }
          }
          className="flex w-full flex-col justify-center bg-[#252525] text-[#F2EDE4] md:absolute md:inset-0 md:h-dvh md:overflow-hidden md:will-change-[clip-path]"
        >
          <div className="mx-auto my-auto w-full max-w-7xl px-5 pt-20 pb-14 font-display font-[429] sm:px-6 md:px-10 md:py-16">
            <div className="mb-6 border-b border-[#F2EDE4]/15 pb-4 md:mb-10 md:pb-6">
              <h2 className="font-display font-[429] text-3xl tracking-tight text-[#F2EDE4] sm:text-4xl md:text-5xl lg:text-6xl">
                Tech Stack
              </h2>
            </div>

            {stack.length ? (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
                {groupedCategories.map((group) => (
                  <TechCategoryCard3D
                    key={group.key}
                    group={group}
                    reduced={Boolean(reduced)}
                    isMobile={isMobile}
                  />
                ))}
              </div>
            ) : (
              <p className="text-[#F2EDE4]/60">Belum ada data tech stack.</p>
            )}
          </div>

          {/* Walking Tokay Gecko 3D (Status: Dorman / non-aktif sementara, siap diaktifkan kembali) */}
          {!reduced && <TechGecko3D dormant />}
        </motion.div>
      </div>
    </section>
  )
}

export function FeaturedProjects({ projects }: { projects: Tables<"projects">[] }) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [viewportWidth, setViewportWidth] = useState(0)
  const carouselRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()

  const count = projects.length
  const GAP = 24

  // Cursor follower motion values
  const mouseX = useMotionValue(-100)
  const mouseY = useMotionValue(-100)
  const cursorSpringX = useSpring(mouseX, { stiffness: 350, damping: 28 })
  const cursorSpringY = useSpring(mouseY, { stiffness: 350, damping: 28 })
  const [isHovering, setIsHovering] = useState(false)
  const [isOverInteractive, setIsOverInteractive] = useState(false)

  // Measure exact viewport width via ResizeObserver
  useEffect(() => {
    if (!carouselRef.current) return
    const el = carouselRef.current
    const updateWidth = (w: number) => {
      if (w > 0) setViewportWidth(Math.round(w))
    }
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        updateWidth(entry.contentRect.width)
      }
    })
    ro.observe(el)
    updateWidth(el.clientWidth)
    return () => ro.disconnect()
  }, [])

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!carouselRef.current) return
    const rect = carouselRef.current.getBoundingClientRect()
    mouseX.set(e.clientX - rect.left)
    mouseY.set(e.clientY - rect.top)

    const target = e.target as HTMLElement | null
    const interactive = Boolean(target?.closest("a, button, [data-interactive]"))
    setIsOverInteractive(interactive)
  }

  const handleMouseEnter = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!carouselRef.current) return
    const rect = carouselRef.current.getBoundingClientRect()
    mouseX.jump(e.clientX - rect.left)
    mouseY.jump(e.clientY - rect.top)
    setIsHovering(true)
  }

  const handleMouseLeave = () => {
    setIsHovering(false)
    setIsOverInteractive(false)
  }

  const paginate = (newDirection: number) => {
    if (count <= 1) return
    setActiveIndex((prev) => Math.max(0, Math.min(count - 1, prev + newDirection)))
  }

  return (
    <section className="border-b border-black/20 py-14 md:py-20 font-['Author',sans-serif]" aria-label="Featured Projects">
      {/* Header Section */}
      <div className="mb-6 md:mb-8 flex flex-wrap items-end justify-between gap-4 md:gap-5">
        <div>
          <h2 className="text-3xl font-semibold tracking-tight text-[#252525] sm:text-4xl md:text-5xl">
            Featured Projects
          </h2>
        </div>
        <div className="flex w-full sm:w-auto flex-wrap items-center justify-between sm:justify-end gap-3 sm:gap-4 md:gap-6">
          {count > 0 && (
            <span className="text-sm font-medium tracking-wider text-[#252525]/70">
              {String(activeIndex + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
            </span>
          )}
          <Link
            href="/projects"
            className="text-xs font-semibold text-[#252525] underline underline-offset-4 transition-colors hover:text-[#a8442d] md:text-sm"
          >
            Lihat Semua Project →
          </Link>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Project sebelumnya"
              onClick={() => paginate(-1)}
              disabled={activeIndex === 0 || count <= 1}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E9E2D5] text-[#252525] transition-colors hover:bg-[#252525] hover:text-[#F2EDE4] disabled:opacity-30 disabled:pointer-events-none"
            >
              ←
            </button>
            <button
              type="button"
              aria-label="Project berikutnya"
              onClick={() => paginate(1)}
              disabled={activeIndex === count - 1 || count <= 1}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E9E2D5] text-[#252525] transition-colors hover:bg-[#252525] hover:text-[#F2EDE4] disabled:opacity-30 disabled:pointer-events-none"
            >
              →
            </button>
          </div>
        </div>
      </div>

      {count > 0 ? (
        <div
          ref={carouselRef}
          onMouseMove={handleMouseMove}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          className="relative w-full overflow-hidden"
        >
          {/* Cursor Follower Dinamis ← Drag → */}
          <motion.div
            aria-hidden="true"
            style={{
              left: cursorSpringX,
              top: cursorSpringY,
            }}
            animate={{
              scale: isHovering && !isOverInteractive && count > 1 ? 1 : 0,
              opacity: isHovering && !isOverInteractive && count > 1 ? 1 : 0,
            }}
            transition={{ duration: 0.18 }}
            className="pointer-events-none absolute z-30 hidden h-20 w-20 -translate-x-1/2 -translate-y-1/2 select-none items-center justify-center rounded-full border border-[#252525]/15 bg-[#F2EDE4] text-xs font-medium text-[#252525] shadow-lg md:flex"
          >
            ← Drag →
          </motion.div>

          {/* Horizontal Sliding Track */}
          <motion.div
            ref={trackRef}
            drag={count > 1 ? "x" : false}
            dragDirectionLock
            dragConstraints={{
              left: viewportWidth ? -Math.max(0, (count - 1) * (viewportWidth + GAP)) : 0,
              right: 0,
            }}
            dragElastic={0.15}
            animate={{ x: viewportWidth ? -activeIndex * (viewportWidth + GAP) : 0 }}
            transition={reduced ? { duration: 0.1 } : { type: "spring", stiffness: 260, damping: 30 }}
            onDragEnd={(_, { offset, velocity }) => {
              const swipeThreshold = 50
              if (offset.x < -swipeThreshold || velocity.x < -300) {
                paginate(1)
              } else if (offset.x > swipeThreshold || velocity.x > 300) {
                paginate(-1)
              }
            }}
            className="flex cursor-grab select-none gap-6 active:cursor-grabbing"
          >
            {projects.map((project, index) => {
              const rawTags = project.tags && project.tags.length > 0 ? project.tags : []
              const repeatCount = rawTags.length > 0 ? Math.max(3, Math.ceil(8 / rawTags.length)) : 0
              const baseTags = Array.from({ length: repeatCount }, (_, i) => rawTags[i % rawTags.length])
              const displayTags = [...baseTags, ...baseTags]

              return (
                <div
                  key={project.id || index}
                  data-card
                  style={{ width: viewportWidth ? `${viewportWidth}px` : "100%" }}
                  className="shrink-0 select-none rounded-md bg-[#E9E2D5] p-4 sm:p-5 md:p-8"
                >
                  <div className="grid grid-cols-1 items-stretch gap-5 sm:gap-6 lg:grid-cols-12 lg:gap-10">
                    {/* Kolom Kiri */}
                    <div className="relative lg:col-span-7">
                      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[6px] bg-[#252525]">
                        {project.cover_url ? (
                          <Image
                            unoptimized
                            fill
                            sizes="(min-width: 1024px) 58vw, 100vw"
                            src={project.cover_url}
                            alt={`Cover ${project.title}`}
                            className="pointer-events-none h-full w-full object-cover"
                            draggable={false}
                            priority={index === 0}
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-4xl font-semibold text-[#F2EDE4]/30">
                            {project.title.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Kolom Kanan */}
                    <div className="flex flex-col justify-between lg:col-span-5 min-w-0 break-words">
                      {/* Baris Atas & Tengah */}
                      <div className="min-w-0 break-words">
                        {/* Baris Atas: Judul + Link Buttons */}
                        <div className="flex flex-wrap items-start justify-between gap-3 min-w-0 break-words">
                          <h3 className="text-lg font-semibold uppercase tracking-tight text-[#252525] sm:text-xl md:text-2xl min-w-0 break-words">
                            {project.title}
                          </h3>
                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            {project.demo_url && (
                              <a
                                href={project.demo_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                onPointerDown={(e) => e.stopPropagation()}
                                className="shrink-0 rounded-[4px] bg-[#F2EDE4] px-3 py-1.5 text-xs font-medium text-[#252525] transition-colors hover:bg-[#252525] hover:text-[#F2EDE4]"
                              >
                                Live Demo ↗
                              </a>
                            )}
                            {project.repo_url && (
                              <a
                                href={project.repo_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                onPointerDown={(e) => e.stopPropagation()}
                                className="shrink-0 rounded-[4px] bg-[#F2EDE4] px-3 py-1.5 text-xs font-medium text-[#252525] transition-colors hover:bg-[#252525] hover:text-[#F2EDE4]"
                              >
                                GitHub ↗
                              </a>
                            )}
                          </div>
                        </div>

                        {/* Bagian Tengah: Deskripsi */}
                        <p className="my-4 sm:my-5 md:my-6 line-clamp-5 font-['Plus_Jakarta_Sans',sans-serif] text-sm leading-relaxed text-[#5B5B5B] md:text-[15px]">
                          {project.summary || project.description_md || "Tidak ada deskripsi tambahan."}
                        </p>
                      </div>

                      {/* Bagian Bawah: Marquee Tech Stack */}
                      {rawTags.length > 0 && (
                        <div className="group w-full overflow-hidden pt-2 min-w-0">
                          <div className="flex w-max gap-3 animate-marquee group-hover:[animation-play-state:paused]">
                            {displayTags.map((tag, idx) => (
                              <div
                                key={`${tag}-${idx}`}
                                className="flex shrink-0 items-center gap-2.5 rounded-[4px] bg-[#F2EDE4] px-3 py-2"
                              >
                                <span className="rounded-[2px] bg-[#252525] px-1.5 py-0.5 text-[10px] font-semibold text-[#F2EDE4]">
                                  {String((idx % rawTags.length) + 1).padStart(2, "0")}
                                </span>
                                <span className="text-xs font-medium text-[#252525]">{tag}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </motion.div>
        </div>
      ) : (
        <p className="text-[#252525]/60">Belum ada project unggulan.</p>
      )}
    </section>
  )
}
