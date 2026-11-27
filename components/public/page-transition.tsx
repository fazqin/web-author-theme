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

type TransitionStage = "idle" | "covering" | "holding" | "revealing"

export function PageTransitionProvider({ children }: { children: React.ReactNode }) {
  const [stage, setStage] = useState<TransitionStage>("idle")
  const stageRef = useRef<TransitionStage>("idle")
  stageRef.current = stage

  const targetHrefRef = useRef<string | null>(null)
  const isRouteChangedRef = useRef(false)
  const prevPathnameRef = useRef<string>("")
  const fallbackTimerRef = useRef<NodeJS.Timeout | null>(null)

  const pathname = usePathname()
  const router = useRouter()

  // Track initial pathname on mount
  useEffect(() => {
    prevPathnameRef.current = pathname
  }, [])

  const clearFallback = useCallback(() => {
    if (fallbackTimerRef.current) {
      clearTimeout(fallbackTimerRef.current)
      fallbackTimerRef.current = null
    }
  }, [])

  // Fase 1: Tutup Layar (Slide dari x: 100% ke 0%)
  const navigateTo = useCallback((href: string) => {
    // Navigasi scroll ke anchor #contact jika sudah di halaman utama
    if (href === "/#contact" && pathname === "/") {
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
    const cleanTarget = href.split("?")[0].split("#")[0]
    const cleanCurrent = pathname.split("?")[0].split("#")[0]
    if (cleanTarget === cleanCurrent && !href.includes("#")) {
      return
    }

    // Cegah trigger ganda jika transisi sedang aktif
    if (stageRef.current !== "idle") {
      return
    }

    targetHrefRef.current = href
    isRouteChangedRef.current = false
    prevPathnameRef.current = pathname
    clearFallback()

    // Prefetch halaman tujuan agar siap di memori Next.js
    try {
      router.prefetch(href)
    } catch {
      // Abaikan jika prefetch gagal
    }

    setStage("covering")
  }, [pathname, router, clearFallback])

  // Tahan (Hold) di x: 0% saat tirai selesai menutup layar penuh
  const handleCoverComplete = useCallback(() => {
    if (stageRef.current !== "covering") return

    const target = targetHrefRef.current
    if (!target) {
      setStage("idle")
      return
    }

    // Jika route sudah berubah sebelum animasi cover selesai
    if (isRouteChangedRef.current) {
      setStage("revealing")
      return
    }

    // Masuk ke fase holding (menahan tirai di x: 0% sembari Next.js merender route baru)
    setStage("holding")

    // Panggil router.push sekarang saat layar tertutup sempurna oleh tirai hitam
    try {
      router.push(target)
    } catch (e) {
      console.error("Navigation error:", e)
      window.location.href = target
      return
    }

    // Fallback timer: jika pathname tidak berubah dalam 750ms, buka tirai agar tidak macet
    clearFallback()
    fallbackTimerRef.current = setTimeout(() => {
      if (stageRef.current === "holding") {
        setStage("revealing")
      }
    }, 750)
  }, [router, clearFallback])

  // Fase 2: Deteksi perubahan pathname dari Next.js App Router
  useEffect(() => {
    // HANYA bereaksi jika pathname BENAR-BENAR BERUBAH dari nilai sebelumnya
    if (prevPathnameRef.current && pathname !== prevPathnameRef.current) {
      prevPathnameRef.current = pathname
      isRouteChangedRef.current = true

      // Jika sedang holding (menunggu route baru siap), saatnya buka tirai
      if (stageRef.current === "holding") {
        clearFallback()
        setStage("revealing")
      }
    }
  }, [pathname, clearFallback])

  // Reset tirai ke idle setelah tirai selesai meluncur keluar (x: -100%)
  const handleRevealComplete = useCallback(() => {
    if (stageRef.current === "revealing") {
      const target = targetHrefRef.current
      setStage("idle")
      targetHrefRef.current = null
      isRouteChangedRef.current = false
      clearFallback()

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
  }, [clearFallback])

  useEffect(() => {
    return () => clearFallback()
  }, [clearFallback])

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
                : stage === "holding"
                ? { x: "0%" }
                : { x: "-100%" }
            }
            transition={
              stage === "covering"
                ? { duration: 0.36, ease: [0.22, 1, 0.36, 1] }
                : stage === "holding"
                ? { duration: 0 }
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
