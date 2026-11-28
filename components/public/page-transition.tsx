"use client"

import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from "react"
import { usePathname, useRouter } from "next/navigation"
import { motion, AnimatePresence } from "motion/react"

interface PageTransitionContextType {
  navigateTo: (href: string) => void
  isTransitioning: boolean
}

const PageTransitionContext = createContext<PageTransitionContextType>({
  navigateTo: () => {},
  isTransitioning: false,
})

export function usePageTransition() {
  return useContext(PageTransitionContext)
}

type TransitionStage = "idle" | "covering" | "revealing"

function normalizePath(rawPath: string): string {
  const clean = rawPath.split("?")[0].split("#")[0] || "/"
  return clean.length > 1 && clean.endsWith("/") ? clean.slice(0, -1) : clean
}

export function PageTransitionProvider({ children }: { children: React.ReactNode }) {
  const [stage, setStage] = useState<TransitionStage>("idle")
  const stageRef = useRef<TransitionStage>("idle")
  stageRef.current = stage

  const targetPathRef = useRef<string | null>(null)
  const fullTargetHrefRef = useRef<string | null>(null)
  const isCoveredRef = useRef(false)
  const fallbackTimerRef = useRef<NodeJS.Timeout | null>(null)
  const revealTimerRef = useRef<NodeJS.Timeout | null>(null)

  const pathname = usePathname()
  const router = useRouter()

  const clearTimers = useCallback(() => {
    if (fallbackTimerRef.current) {
      clearTimeout(fallbackTimerRef.current)
      fallbackTimerRef.current = null
    }
    if (revealTimerRef.current) {
      clearTimeout(revealTimerRef.current)
      revealTimerRef.current = null
    }
  }, [])

  // Tahap 3: Reveal keluar ke kiri (x: "0%" -> "-100%") setelah halaman baru selesai di-paint
  const triggerReveal = useCallback(() => {
    clearTimers()
    revealTimerRef.current = setTimeout(() => {
      if (stageRef.current === "covering") {
        setStage("revealing")
      }
    }, 80)
  }, [clearTimers])

  // Tahap 1: Covering - Mulai transisi saat link diklik
  const navigateTo = useCallback((href: string) => {
    const cleanTarget = normalizePath(href)
    const cleanCurrent = normalizePath(pathname)

    // Navigasi scroll ke anchor #contact jika sudah di halaman utama
    if (href === "/#contact" && cleanCurrent === "/") {
      const el = document.getElementById("contact")
      if (el) {
        if (typeof window !== "undefined" && (window as any).__lenis) {
          (window as any).__lenis.scrollTo(el, { duration: 1.2 })
        } else {
          el.scrollIntoView({ behavior: "smooth" })
        }
      }
      return
    }

    // Jika target sama persis dengan halaman saat ini tanpa hash
    if (cleanTarget === cleanCurrent && !href.includes("#")) {
      return
    }

    // Cegah trigger ganda jika transisi sedang aktif
    if (stageRef.current !== "idle") {
      return
    }

    targetPathRef.current = cleanTarget
    fullTargetHrefRef.current = href
    isCoveredRef.current = false
    clearTimers()

    // Prefetch halaman tujuan agar siap di memori Next.js
    try {
      router.prefetch(href)
    } catch {
      // Abaikan jika prefetch gagal
    }

    setStage("covering")
  }, [pathname, router, clearTimers])

  // Tahap 2: Hold - onAnimationComplete saat tirai selesai menutup di x: "0%"
  const handleCoverComplete = useCallback(() => {
    if (stageRef.current !== "covering") return

    const target = fullTargetHrefRef.current
    if (!target) {
      setStage("idle")
      return
    }

    isCoveredRef.current = true

    // Panggil router.push saat layar tertutup sempurna oleh tirai hitam
    try {
      router.push(target)
    } catch (e) {
      console.error("Navigation error:", e)
      window.location.href = target
      return
    }

    // Jika pathname saat ini sudah sama persis dengan target
    const cleanCurrent = normalizePath(pathname)
    if (cleanCurrent === targetPathRef.current) {
      triggerReveal()
      return
    }

    // Fallback pengaman 1200ms jika pathname tidak berubah atau navigasi terhambat
    clearTimers()
    fallbackTimerRef.current = setTimeout(() => {
      if (stageRef.current === "covering") {
        triggerReveal()
      }
    }, 1200)
  }, [router, pathname, clearTimers, triggerReveal])

  // Deteksi perubahan pathname dari Next.js App Router (Hold until route ready)
  useEffect(() => {
    const cleanCurrent = normalizePath(pathname)
    if (
      stageRef.current === "covering" &&
      isCoveredRef.current &&
      targetPathRef.current &&
      cleanCurrent === targetPathRef.current
    ) {
      triggerReveal()
    }
  }, [pathname, triggerReveal])

  // Reset tirai ke idle setelah tirai selesai meluncur keluar di x: "-100%"
  const handleRevealComplete = useCallback(() => {
    if (stageRef.current === "revealing") {
      const target = fullTargetHrefRef.current
      setStage("idle")
      targetPathRef.current = null
      fullTargetHrefRef.current = null
      isCoveredRef.current = false
      clearTimers()

      // Jika target memiliki anchor hash (misal /#contact), scroll ke elemen tersebut
      if (target && target.includes("#")) {
        const hash = target.split("#")[1]
        if (hash) {
          setTimeout(() => {
            const el = document.getElementById(hash)
            if (el) {
              if (typeof window !== "undefined" && (window as any).__lenis) {
                (window as any).__lenis.scrollTo(el, { duration: 1.2 })
              } else {
                el.scrollIntoView({ behavior: "smooth" })
              }
            }
          }, 60)
        }
      }
    }
  }, [clearTimers])

  useEffect(() => {
    return () => clearTimers()
  }, [clearTimers])

  return (
    <PageTransitionContext.Provider value={{ navigateTo, isTransitioning: stage !== "idle" }}>
      {children}

      {/* Global Transition Curtain Layer Tunggal */}
      <AnimatePresence>
        {stage !== "idle" && (
          <motion.div
            key="global-page-curtain"
            initial={{ x: "100%" }}
            animate={
              stage === "covering"
                ? { x: "0%" }
                : { x: "-100%" }
            }
            transition={
              stage === "covering"
                ? { duration: 0.35, ease: [0.22, 1, 0.36, 1] }
                : { duration: 0.40, ease: [0.22, 1, 0.36, 1] }
            }
            onAnimationComplete={() => {
              if (stageRef.current === "covering") {
                handleCoverComplete()
              } else if (stageRef.current === "revealing") {
                handleRevealComplete()
              }
            }}
            className="fixed inset-0 z-[70] bg-[#252525] pointer-events-auto select-none"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>
    </PageTransitionContext.Provider>
  )
}
