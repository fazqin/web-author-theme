"use client"

import React, { useId, useRef, useState, useEffect } from "react"
import Image from "next/image"
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useScroll,
  useReducedMotion,
} from "motion/react"
import type { Tables } from "@/src/types/database"

const ASTERISK_PATH =
  "M85 5 H115 L112 71 L156 24 L176 44 L129 88 L195 85 V115 L129 112 L176 156 L156 176 L112 129 L115 195 H85 L88 129 L44 176 L24 156 L71 112 L5 115 V85 L71 88 L24 44 L44 24 L88 71 Z"

export function BiodataAsteriskSection({ profile }: { profile: Tables<"profile"> | null }) {
  const bioRef = useRef<HTMLElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)
  const mobileContainerRef = useRef<HTMLDivElement>(null)
  const mobileSlotRef = useRef<HTMLDivElement>(null)
  const filterId = useId().replace(/:/g, "")
  const reduced = useReducedMotion()

  const [isMobile, setIsMobile] = useState(false)
  const [offsetCenter, setOffsetCenter] = useState(0)
  const [mobileRects, setMobileRects] = useState({
    startX: 0,
    startY: 0,
    endX: 0,
    endY: 0,
  })

  // Listen to screen size to toggle mobile layout choreography
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768)
    }
    checkMobile()
    window.addEventListener("resize", checkMobile)
    return () => window.removeEventListener("resize", checkMobile)
  }, [])

  // Scroll Progress tied to runway (175vh mobile, 220vh desktop)
  const { scrollYProgress } = useScroll({
    target: bioRef,
    offset: ["start start", "end end"],
  })

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    mass: 0.35,
  })

  const progress = reduced ? scrollYProgress : smoothProgress

  // Stage 1 (0.00 -> 0.40): Asterisk at center turns from #F2EDE4 to solid #252525
  const asteriskFill = useTransform(progress, [0.05, 0.38], ["#F2EDE4", "#252525"])
  const debossOpacity = useTransform(progress, [0.05, 0.38], [1, 0])

  // Stage 2: Column 2 (Photo) & Column 3 (Bio) reveal
  const colsOpacity = useTransform(progress, [0.45, 0.78, 1], [0, 1, 1])
  const colsY = useTransform(progress, [0.45, 0.78, 1], [24, 0, 0])

  // Calculate desktop horizontal offset & mobile start/end coordinates
  useEffect(() => {
    const calcOffset = () => {
      if (window.innerWidth < 768) {
        setOffsetCenter(0)
        const container = mobileContainerRef.current
        const slot = mobileSlotRef.current
        if (container && slot) {
          const cRect = container.getBoundingClientRect()
          const sRect = slot.getBoundingClientRect()
          const currentColsY = colsY.get()
          const slotW = sRect.width || 28
          const slotH = sRect.height || 28
          setMobileRects({
            startX: Math.round(cRect.width / 2 - slotW / 2),
            startY: Math.round(cRect.height / 2 - slotH / 2),
            endX: Math.round(sRect.left - cRect.left),
            endY: Math.round(sRect.top - cRect.top - currentColsY),
          })
        }
        return
      }

      const el = gridRef.current
      if (!el) return
      const col1 = el.children[0] as HTMLElement | undefined
      const col2 = el.children[1] as HTMLElement | undefined
      if (col1 && col2) {
        const rect1 = col1.getBoundingClientRect()
        const rect2 = col2.getBoundingClientRect()
        const dist = rect2.left + rect2.width / 2 - (rect1.left + rect1.width / 2)
        setOffsetCenter(dist)
      }
    }

    calcOffset()
    const ro = new ResizeObserver(calcOffset)
    if (gridRef.current) ro.observe(gridRef.current)
    if (mobileContainerRef.current) ro.observe(mobileContainerRef.current)
    window.addEventListener("resize", calcOffset)

    return () => {
      ro.disconnect()
      window.removeEventListener("resize", calcOffset)
    }
  }, [colsY])

  // Stage 2 (0.40 -> 0.78): Asterisk slides from center to Column 1 (desktop X, mobile X/Y + Scale)
  const asteriskX = useTransform(
    progress,
    [0, 0.4, 0.78, 1],
    [offsetCenter, offsetCenter, 0, 0]
  )
  const mobileAsteriskX = useTransform(
    progress,
    [0, 0.4, 0.78, 1],
    [mobileRects.startX, mobileRects.startX, mobileRects.endX, mobileRects.endX]
  )
  const mobileAsteriskY = useTransform(
    progress,
    [0, 0.4, 0.78, 1],
    [mobileRects.startY, mobileRects.startY, mobileRects.endY, mobileRects.endY]
  )
  const mobileAsteriskScale = useTransform(
    progress,
    [0, 0.4, 0.78, 1],
    [4.6, 4.6, 1, 1]
  )

  // Stage 1 Interactive Cursor Tracking (0 React re-renders)
  const darkOffsetRef = useRef<SVGFEOffsetElement>(null)
  const lightOffsetRef = useRef<SVGFEOffsetElement>(null)

  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)

  const cursorSpringX = useSpring(rawX, { stiffness: 95, damping: 22, mass: 0.45 })
  const cursorSpringY = useSpring(rawY, { stiffness: 95, damping: 22, mass: 0.45 })

  const rawRotateX = useTransform(cursorSpringY, [-1, 1], [5, -5])
  const rawRotateY = useTransform(cursorSpringX, [-1, 1], [-5, 5])
  const tiltFade = useTransform(progress, [0.35, 0.45], [1, 0])

  const rotateX = useTransform(
    [rawRotateX, tiltFade],
    ([rx, tf]) => (rx as number) * (tf as number)
  )
  const rotateY = useTransform(
    [rawRotateY, tiltFade],
    ([ry, tf]) => (ry as number) * (tf as number)
  )

  const updateOffsets = () => {
    const x = cursorSpringX.get()
    const y = cursorSpringY.get()
    const darkDx = (3 - x * 11).toFixed(2)
    const darkDy = (3 - y * 11).toFixed(2)
    const lightDx = (-3 + x * 11).toFixed(2)
    const lightDy = (-3 + y * 11).toFixed(2)

    if (darkOffsetRef.current) {
      darkOffsetRef.current.setAttribute("dx", darkDx)
      darkOffsetRef.current.setAttribute("dy", darkDy)
    }
    if (lightOffsetRef.current) {
      lightOffsetRef.current.setAttribute("dx", lightDx)
      lightOffsetRef.current.setAttribute("dy", lightDy)
    }
  }

  useEffect(() => {
    const unsubX = cursorSpringX.on("change", updateOffsets)
    const unsubY = cursorSpringY.on("change", updateOffsets)
    updateOffsets()
    return () => {
      unsubX()
      unsubY()
    }
  }, [cursorSpringX, cursorSpringY])

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (reduced || isMobile || !bioRef.current) return
    const rect = bioRef.current.getBoundingClientRect()
    const x = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2))
    const y = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2))
    rawX.set(x)
    rawY.set(y)
  }

  const handleMouseLeave = () => {
    rawX.set(0)
    rawY.set(0)
  }

  const bioText = profile?.short_bio || profile?.long_bio_md || ""
  const facts = Array.isArray(profile?.facts)
    ? profile.facts.filter(
        (fact): fact is { label: string; value: string } =>
          !!fact &&
          typeof fact === "object" &&
          !Array.isArray(fact) &&
          typeof fact.label === "string" &&
          typeof fact.value === "string"
      )
    : []

  const isStaticMode = Boolean(reduced)
  const mobileFilterId = `${filterId}-mobile`

  return (
    <section
      ref={bioRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      aria-label="Biodata"
      className="relative h-[175vh] w-full snap-start md:h-[220vh]"
    >
      <div className="sticky top-0 flex h-dvh items-center overflow-hidden pt-14 pb-4 md:py-0">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-6 md:px-10">
          {/* MOBILE (< 768px): Kartu Editorial Terpadu + Animasi Asterisk Center -> Header */}
          <div ref={mobileContainerRef} className="relative md:hidden">
            {/* Asterisk Beranimasi (tampil di tengah saat Stage 1, lalu mengecil mulus ke posisi header sejajar nama) */}
            {!isStaticMode && (
              <motion.div
                style={{
                  x: mobileAsteriskX,
                  y: mobileAsteriskY,
                  scale: mobileAsteriskScale,
                  transformOrigin: "center center",
                }}
                className="pointer-events-none absolute top-0 left-0 z-20 flex h-7 w-7 items-center justify-center will-change-transform"
              >
                <svg viewBox="0 0 200 200" aria-hidden="true" className="h-7 w-7 overflow-visible">
                  <defs>
                    <filter id={mobileFilterId} x="-40%" y="-40%" width="180%" height="180%">
                      <feOffset in="SourceAlpha" dx="3" dy="3" result="offsetDark" />
                      <feGaussianBlur in="offsetDark" stdDeviation="3.5" result="blurDark" />
                      <feComposite in="SourceAlpha" in2="blurDark" operator="out" result="shadowInner" />
                      <feFlood floodColor="#252525" floodOpacity="0.45" result="floodDark" />
                      <feComposite in="floodDark" in2="shadowInner" operator="in" result="darkBevel" />

                      <feOffset in="SourceAlpha" dx="-3" dy="-3" result="offsetLight" />
                      <feGaussianBlur in="offsetLight" stdDeviation="3.5" result="blurLight" />
                      <feComposite in="SourceAlpha" in2="blurLight" operator="out" result="highlightInner" />
                      <feFlood floodColor="#FFFFFF" floodOpacity="0.75" result="floodLight" />
                      <feComposite in="floodLight" in2="highlightInner" operator="in" result="lightBevel" />

                      <feMerge>
                        <feMergeNode in="SourceGraphic" />
                        <feMergeNode in="darkBevel" />
                        <feMergeNode in="lightBevel" />
                      </feMerge>
                    </filter>
                  </defs>
                  <motion.path d={ASTERISK_PATH} style={{ fill: asteriskFill }} />
                  <motion.path
                    d={ASTERISK_PATH}
                    fill="#F2EDE4"
                    filter={`url(#${mobileFilterId})`}
                    style={{ opacity: debossOpacity }}
                  />
                </svg>
              </motion.div>
            )}

            {/* Kartu Biodata Editorial Mobile */}
            <motion.div
              style={isStaticMode ? undefined : { opacity: colsOpacity, y: colsY }}
              className="max-h-[82dvh] overflow-y-auto rounded-[6px] bg-[#E9E2D5] p-5 space-y-4 text-left shadow-xs"
            >
              {/* Header Editorial: Foto Portrait Proporsional di Kiri + Identitas di Kanan */}
              <div className="flex items-start gap-4">
                <div className="relative w-28 sm:w-32 aspect-[4/5] rounded-xl overflow-hidden bg-[#DBD6CC] shrink-0 shadow-xs">
                  {profile?.avatar_url ? (
                    <Image
                      unoptimized
                      fill
                      sizes="(min-width: 640px) 128px, 112px"
                      src={profile.avatar_url}
                      alt={`Foto ${profile.full_name || "Profile"}`}
                      className="h-full w-full object-cover object-top"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center font-display text-2xl font-semibold text-[#252525]/35">
                      {profile?.full_name?.slice(0, 2).toUpperCase() || "FQ"}
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1 pt-0.5">
                  <div className="flex items-center gap-2">
                    <div
                      ref={mobileSlotRef}
                      className="flex h-7 w-7 shrink-0 items-center justify-center"
                      aria-hidden="true"
                    >
                      {isStaticMode && (
                        <svg viewBox="0 0 200 200" className="h-7 w-7">
                          <path d={ASTERISK_PATH} fill="#252525" />
                        </svg>
                      )}
                    </div>
                    <h3 className="font-display text-lg sm:text-xl font-semibold uppercase tracking-tight text-[#252525] leading-tight break-words">
                      {profile?.full_name || "FAZA QINTHORO"}
                    </h3>
                  </div>

                  <p className="mt-1.5 text-sm font-medium text-[#5B5B5B]">
                    {profile?.headline || "Data & ML Engineer"}
                  </p>

                  {bioText && (
                    <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#252525]/85">
                      {bioText}
                    </p>
                  )}
                </div>
              </div>

              {/* Garis Pemisah Tipis + Grid 2 Kolom Ringkas */}
              <div className="grid grid-cols-2 gap-3 border-t border-black/10 pt-4 text-xs">
                {profile?.location && (
                  <div className="min-w-0 break-words">
                    <span className="block font-medium text-[#5B5B5B]">Lokasi</span>
                    <span className="mt-0.5 block font-semibold text-[#252525]">
                      {profile.location}
                    </span>
                  </div>
                )}

                <div className="min-w-0 break-words">
                  <span className="block font-medium text-[#5B5B5B]">Status</span>
                  <span className="mt-0.5 inline-flex items-center gap-1.5 font-semibold text-[#252525]">
                    {profile?.available_for_work ? (
                      <>
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600 animate-pulse" />
                        Available for work
                      </>
                    ) : (
                      "Not available"
                    )}
                  </span>
                </div>

                {facts.map((fact, index) => (
                  <div key={`${fact.label}-${index}`} className="min-w-0 break-words">
                    <span className="block font-medium text-[#5B5B5B]">{fact.label}</span>
                    <span className="mt-0.5 block font-semibold text-[#252525]">
                      {fact.value}
                    </span>
                  </div>
                ))}
              </div>

              {profile?.cv_url && (
                <div className="pt-1">
                  <a
                    href={profile.cv_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#252525] px-4 py-2 text-xs font-semibold text-[#F2EDE4] transition-colors hover:bg-black"
                  >
                    Download CV ↗
                  </a>
                </div>
              )}
            </motion.div>
          </div>

          {/* DESKTOP & TABLET (>= 768px): 100% Pertahankan Layout 3 Kolom */}
          <div
            ref={gridRef}
            className="hidden md:grid md:grid-cols-3 items-stretch gap-6 lg:gap-8"
          >
            {/* 1. Kolom Kiri: Asterisk Emblem */}
            <div className="flex items-center justify-center p-4 lg:p-6">
              <div style={{ perspective: 1000 }} className="flex items-center justify-center">
                <motion.div
                  style={{
                    x: isStaticMode ? 0 : asteriskX,
                    rotateX: isStaticMode ? 0 : rotateX,
                    rotateY: isStaticMode ? 0 : rotateY,
                    transformStyle: "preserve-3d",
                  }}
                  className="relative flex items-center justify-center will-change-transform"
                >
                  <svg
                    viewBox="0 0 200 200"
                    aria-hidden="true"
                    className="aspect-square w-[250px] overflow-visible lg:w-[290px]"
                  >
                    <defs>
                      <filter id={filterId} x="-40%" y="-40%" width="180%" height="180%">
                        {/* Dark Inner Shadow */}
                        <feOffset
                          ref={darkOffsetRef}
                          in="SourceAlpha"
                          dx="3"
                          dy="3"
                          result="offsetDark"
                        />
                        <feGaussianBlur in="offsetDark" stdDeviation="3.5" result="blurDark" />
                        <feComposite
                          in="SourceAlpha"
                          in2="blurDark"
                          operator="out"
                          result="shadowInner"
                        />
                        <feFlood floodColor="#252525" floodOpacity="0.45" result="floodDark" />
                        <feComposite
                          in="floodDark"
                          in2="shadowInner"
                          operator="in"
                          result="darkBevel"
                        />

                        {/* Light Inner Highlight */}
                        <feOffset
                          ref={lightOffsetRef}
                          in="SourceAlpha"
                          dx="-3"
                          dy="-3"
                          result="offsetLight"
                        />
                        <feGaussianBlur in="offsetLight" stdDeviation="3.5" result="blurLight" />
                        <feComposite
                          in="SourceAlpha"
                          in2="blurLight"
                          operator="out"
                          result="highlightInner"
                        />
                        <feFlood floodColor="#FFFFFF" floodOpacity="0.75" result="floodLight" />
                        <feComposite
                          in="floodLight"
                          in2="highlightInner"
                          operator="in"
                          result="lightBevel"
                        />

                        {/* Composite onto paper */}
                        <feMerge>
                          <feMergeNode in="SourceGraphic" />
                          <feMergeNode in="darkBevel" />
                          <feMergeNode in="lightBevel" />
                        </feMerge>
                      </filter>
                    </defs>

                    {/* Base Path: turns from #F2EDE4 to #252525 */}
                    <motion.path
                      d={ASTERISK_PATH}
                      style={{ fill: isStaticMode ? "#252525" : asteriskFill }}
                    />

                    {/* Deboss Overlay: fades from 1 to 0 during Stage 1 */}
                    {!isStaticMode && (
                      <motion.path
                        d={ASTERISK_PATH}
                        fill="#F2EDE4"
                        filter={`url(#${filterId})`}
                        style={{ opacity: debossOpacity }}
                      />
                    )}
                  </svg>
                </motion.div>
              </div>
            </div>

            {/* 2. Kolom Tengah: Kartu Foto Portrait */}
            <motion.div
              style={isStaticMode ? undefined : { opacity: colsOpacity, y: colsY }}
              className="flex flex-col justify-center"
            >
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[6px] bg-[#E9E2D5] shadow-xs">
                {profile?.avatar_url ? (
                  <Image
                    unoptimized
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                    src={profile.avatar_url}
                    alt={`Foto ${profile.full_name || "Profile"}`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center font-display text-4xl font-semibold text-[#252525]/30">
                    {profile?.full_name?.slice(0, 2).toUpperCase() || "FQ"}
                  </div>
                )}
              </div>
            </motion.div>

            {/* 3. Kolom Kanan: Kartu Biodata bg-[#E9E2D5] */}
            <motion.div
              style={isStaticMode ? undefined : { opacity: colsOpacity, y: colsY }}
              className="flex flex-col justify-center"
            >
              <div className="flex h-full flex-col justify-between rounded-[6px] bg-[#E9E2D5] p-7 text-left shadow-xs lg:p-9">
                {/* Bagian Atas: Nama lengkap uppercase tebal + headline */}
                <div>
                  <h3 className="font-display text-2xl font-semibold uppercase tracking-tight text-[#252525] lg:text-[30px]">
                    {profile?.full_name || "Biodata"}
                  </h3>
                  {profile?.headline && (
                    <p className="mt-2 text-base font-medium text-[#5B5B5B] md:text-lg">
                      {profile.headline}
                    </p>
                  )}
                </div>

                {/* Bagian Bawah: Paragraf bio + metadata 2 kolom */}
                <div className="mt-6">
                  {bioText && (
                    <p className="mb-6 text-base leading-relaxed text-[#252525]/90 md:text-[18px]">
                      {bioText}
                    </p>
                  )}

                  <div className="grid grid-cols-2 gap-4 border-t border-[#252525]/10 pt-4 text-xs">
                    {profile?.location && (
                      <div className="min-w-0 break-words">
                        <span className="block font-medium text-[#5B5B5B]">Lokasi</span>
                        <span className="mt-0.5 block font-semibold text-[#252525]">
                          {profile.location}
                        </span>
                      </div>
                    )}

                    <div className="min-w-0 break-words">
                      <span className="block font-medium text-[#5B5B5B]">Status</span>
                      <span className="mt-0.5 inline-flex items-center gap-1.5 font-semibold text-[#252525]">
                        {profile?.available_for_work ? (
                          <>
                            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600 animate-pulse" />
                            Available for work
                          </>
                        ) : (
                          "Not available"
                        )}
                      </span>
                    </div>

                    {facts.map((fact, index) => (
                      <div key={`${fact.label}-${index}`} className="min-w-0 break-words">
                        <span className="block font-medium text-[#5B5B5B]">{fact.label}</span>
                        <span className="mt-0.5 block font-semibold text-[#252525]">
                          {fact.value}
                        </span>
                      </div>
                    ))}

                    {profile?.cv_url && (
                      <div className="col-span-2 pt-2">
                        <a
                          href={profile.cv_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#252525] px-4 py-2 text-xs font-semibold text-[#F2EDE4] transition-colors hover:bg-black"
                        >
                          Download CV ↗
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}
