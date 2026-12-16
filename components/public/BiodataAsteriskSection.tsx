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

export function BiodataAsteriskSection({ profile }: { profile: Tables<"profile"> | null }) {
  const bioRef = useRef<HTMLElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)
  const filterId = useId().replace(/:/g, "")
  const reduced = useReducedMotion()

  const [isMobile, setIsMobile] = useState(false)
  const [offsetCenter, setOffsetCenter] = useState(0)
  const [offsetYCenter, setOffsetYCenter] = useState(0)

  // Listen to screen size to toggle mobile layout choreography
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768)
    }
    checkMobile()
    window.addEventListener("resize", checkMobile)
    return () => window.removeEventListener("resize", checkMobile)
  }, [])

  // Calculate center offset: horizontal on desktop (Col 1 -> Col 2), vertical on mobile (Header -> viewport center)
  useEffect(() => {
    const el = gridRef.current
    if (!el) return

    const calcOffset = () => {
      const col1 = el.children[0] as HTMLElement | undefined
      if (window.innerWidth < 768) {
        setOffsetCenter(0)
        if (col1) {
          const elRect = el.getBoundingClientRect()
          const rect1 = col1.getBoundingClientRect()
          const gridCenterY = elRect.top + elRect.height / 2
          const col1CenterY = rect1.top + rect1.height / 2
          setOffsetYCenter(gridCenterY - col1CenterY)
        }
        return
      }
      setOffsetYCenter(0)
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
    ro.observe(el)
    window.addEventListener("resize", calcOffset)

    return () => {
      ro.disconnect()
      window.removeEventListener("resize", calcOffset)
    }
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

  // Stage 2 (0.40 -> 0.78): Asterisk slides from center to Column 1 (desktop X, mobile Y + Scale)
  const asteriskX = useTransform(
    progress,
    [0, 0.4, 0.78, 1],
    [offsetCenter, offsetCenter, 0, 0]
  )
  const asteriskY = useTransform(
    progress,
    [0, 0.4, 0.78, 1],
    [offsetYCenter, offsetYCenter, 0, 0]
  )
  const asteriskScale = useTransform(
    progress,
    [0, 0.4, 0.78, 1],
    [2.6, 2.6, 1, 1]
  )

  // Stage 2: Column 2 (Photo) & Column 3 (Bio) reveal
  const colsOpacity = useTransform(progress, [0.45, 0.78, 1], [0, 1, 1])
  const colsY = useTransform(progress, [0.45, 0.78, 1], [24, 0, 0])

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

  return (
    <section
      ref={bioRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      aria-label="Biodata"
      className="relative h-[175vh] w-full snap-start md:h-[220vh]"
    >
      <div className="sticky top-0 flex h-dvh items-center overflow-hidden pt-14 pb-4 md:py-0">
        <div className="mx-auto w-full max-w-7xl max-h-[82dvh] overflow-y-auto px-5 sm:px-6 md:max-h-none md:overflow-visible md:px-10">
          <div
            ref={gridRef}
            className="grid grid-cols-1 items-stretch gap-3 md:grid-cols-3 md:gap-6 lg:gap-8"
          >
            {/* 1. Kolom Kiri: Asterisk Emblem */}
            <div className="flex items-center justify-center py-1 md:p-4 lg:p-6">
              <div style={{ perspective: 1000 }} className="flex items-center justify-center">
                <motion.div
                  style={
                    isStaticMode
                      ? { x: 0, y: 0, scale: 1, rotateX: 0, rotateY: 0, transformStyle: "preserve-3d" }
                      : isMobile
                      ? { x: 0, y: asteriskY, scale: asteriskScale, rotateX: 0, rotateY: 0, transformStyle: "preserve-3d" }
                      : { x: asteriskX, rotateX, rotateY, transformStyle: "preserve-3d" }
                  }
                  className="relative z-20 flex items-center justify-center will-change-transform"
                >
                  <svg
                    viewBox="0 0 200 200"
                    aria-hidden="true"
                    className="aspect-square w-[56px] overflow-visible sm:w-[68px] md:w-[250px] lg:w-[290px]"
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
                      d="M85 5 H115 L112 71 L156 24 L176 44 L129 88 L195 85 V115 L129 112 L176 156 L156 176 L112 129 L115 195 H85 L88 129 L44 176 L24 156 L71 112 L5 115 V85 L71 88 L24 44 L44 24 L88 71 Z"
                      style={{ fill: isStaticMode ? "#252525" : asteriskFill }}
                    />

                    {/* Deboss Overlay: fades from 1 to 0 during Stage 1 */}
                    {!isStaticMode && (
                      <motion.path
                        d="M85 5 H115 L112 71 L156 24 L176 44 L129 88 L195 85 V115 L129 112 L176 156 L156 176 L112 129 L115 195 H85 L88 129 L44 176 L24 156 L71 112 L5 115 V85 L71 88 L24 44 L44 24 L88 71 Z"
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
              <div className="relative h-[140px] sm:h-[180px] md:h-auto md:aspect-[4/5] w-full overflow-hidden rounded-[6px] bg-[#E9E2D5] shadow-xs">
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
              <div className="flex h-full flex-col justify-between rounded-[6px] bg-[#E9E2D5] p-4 sm:p-5 text-left shadow-xs md:p-7 lg:p-9">
                {/* Bagian Atas: Nama lengkap uppercase tebal + headline */}
                <div>
                  <h3 className="font-display text-lg sm:text-xl md:text-2xl font-semibold uppercase tracking-tight text-[#252525] lg:text-[30px] break-words">
                    {profile?.full_name || "Biodata"}
                  </h3>
                  {profile?.headline && (
                    <p className="mt-1 sm:mt-1.5 md:mt-2 text-xs sm:text-sm font-medium text-[#5B5B5B] md:text-lg">
                      {profile.headline}
                    </p>
                  )}
                </div>

                {/* Bagian Bawah: Paragraf bio + metadata 2 kolom */}
                <div className="mt-3 sm:mt-4 md:mt-6">
                  {bioText && (
                    <p className="mb-3 sm:mb-4 md:mb-6 text-xs sm:text-sm leading-relaxed text-[#252525]/90 md:text-[18px]">
                      {bioText}
                    </p>
                  )}

                  <div className="grid grid-cols-2 gap-2.5 sm:gap-3 md:gap-4 border-t border-[#252525]/10 pt-3 md:pt-4 text-[11px] md:text-xs">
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
