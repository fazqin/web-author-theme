"use client"

import { useEffect, useRef, useState } from "react"
import { useReducedMotion } from "motion/react"

declare global {
  namespace JSX {
    interface IntrinsicElements {
      "model-viewer": any
    }
  }
  namespace React {
    namespace JSX {
      interface IntrinsicElements {
        "model-viewer": any
      }
    }
  }
}

// Koordinat lintasan diagonal dari pojok kiri atas menuju pojok kanan bawah
// Start: area ikon asterisk kiri atas (-44vw, -40vh)
// End: keluar di pojok kanan bawah (46vw, 44vh)
const START_X = -44
const START_Y = -40
const END_X = 46
const END_Y = 44
const DELTA_X = END_X - START_X // 90vw
const DELTA_Y = END_Y - START_Y // 84vh
const ROTATION = -38 // Arah kepala menghadap searah jalur (kanan-bawah)
const TOTAL_DURATION = 16.666666 // Durasi klip animasi in-place

// Status animasi gecko: set ke false untuk mengaktifkan kembali
const IS_DORMANT_DEFAULT = true

export function TechGecko3D({
  className,
  dormant = IS_DORMANT_DEFAULT,
}: {
  className?: string
  dormant?: boolean
}) {
  const reduced = useReducedMotion()
  const containerRef = useRef<HTMLDivElement>(null)
  const moverRef = useRef<HTMLDivElement>(null)
  const viewerRef = useRef<any>(null)
  const [mounted, setMounted] = useState(false)
  const isVisibleRef = useRef(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Observer agar animasi hanya aktif saat section Tech Stack terlihat di layar
  useEffect(() => {
    if (!mounted || reduced || dormant) return
    const el = containerRef.current
    if (!el) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisibleRef.current = entry.isIntersecting
        const viewer = viewerRef.current
        if (viewer && typeof viewer.play === "function") {
          if (entry.isIntersecting) {
            viewer.play().catch(() => {})
          } else {
            viewer.pause()
          }
        }
      },
      { threshold: 0.05 }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [mounted, reduced])

  // Pastikan animasi berjalan autoplay dan loop
  useEffect(() => {
    if (!mounted || reduced || dormant) return
    const viewer = viewerRef.current
    if (!viewer) return

    const handleLoad = () => {
      if (viewer.availableAnimations && viewer.availableAnimations.length > 0) {
        viewer.animationName = viewer.availableAnimations[0]
      }
      if (typeof viewer.play === "function") {
        viewer.play().catch(() => {})
      }
    }

    viewer.addEventListener("load", handleLoad)
    if (viewer.loaded) {
      handleLoad()
    }

    return () => {
      viewer.removeEventListener("load", handleLoad)
    }
  }, [mounted, reduced, dormant])

  // requestAnimationFrame Linear Diagonal Movement
  useEffect(() => {
    if (!mounted || reduced || dormant) return
    let rafId: number

    const tick = () => {
      const viewer = viewerRef.current
      const mover = moverRef.current

      if (viewer && mover && isVisibleRef.current) {
        const currentTime = viewer.currentTime || 0
        const duration = viewer.duration > 0 ? viewer.duration : TOTAL_DURATION
        const progress = Math.min(1, Math.max(0, (currentTime % duration) / duration))

        const currentX = START_X + progress * DELTA_X
        const currentY = START_Y + progress * DELTA_Y

        // Transisi opacity halus saat mulai masuk & keluar di luar tepi layar
        let opacity = 1
        if (progress < 0.02) {
          opacity = progress / 0.02
        } else if (progress > 0.98) {
          opacity = Math.max(0, (1 - progress) / 0.02)
        }

        mover.style.transform = `translate3d(${currentX.toFixed(3)}vw, ${currentY.toFixed(3)}vh, 0) rotate(${ROTATION}deg)`
        mover.style.opacity = opacity.toFixed(3)
      }

      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [mounted, reduced, dormant])

  if (!mounted || reduced || dormant) {
    return null
  }

  return (
    <div
      ref={containerRef}
      className={`pointer-events-none select-none absolute inset-0 z-20 h-full w-full overflow-visible ${className || ""}`}
      style={{ backgroundColor: "transparent" }}
    >
      <div
        ref={moverRef}
        className="pointer-events-none absolute inset-0 h-full w-full will-change-transform"
        style={{
          transformOrigin: "center center",
          transform: `translate3d(${START_X}vw, ${START_Y}vh, 0) rotate(${ROTATION}deg)`,
        }}
      >
        <model-viewer
          ref={viewerRef}
          src="/gecko.glb"
          autoplay
          loop
          disable-zoom
          disable-pan
          interaction-prompt="none"
          camera-orbit="0deg 180deg 155%"
          min-camera-orbit="auto 0deg auto"
          max-camera-orbit="auto 180deg auto"
          environment-image="neutral"
          exposure="1.55"
          ar-status="not-presenting"
          style={{
            width: "100%",
            height: "100%",
            backgroundColor: "transparent",
          }}
        >
          <div slot="progress-bar" style={{ display: "none" }} />
          <div slot="ar-button" style={{ display: "none" }} />
        </model-viewer>
      </div>
    </div>
  )
}
