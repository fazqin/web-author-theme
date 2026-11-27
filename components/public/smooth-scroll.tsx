"use client"

import React, { useEffect, useRef } from "react"
import { usePathname } from "next/navigation"
import Lenis from "lenis"
import "lenis/dist/lenis.css"

interface SmoothScrollProps {
  children?: React.ReactNode
}

declare global {
  interface Window {
    __lenis?: Lenis | null
  }
}

export function SmoothScroll({ children }: SmoothScrollProps) {
  const pathname = usePathname()
  const lenisRef = useRef<Lenis | null>(null)

  useEffect(() => {
    // Respect prefers-reduced-motion and touch / mobile devices
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (prefersReduced) {
      return
    }

    const lenis = new Lenis({
      autoRaf: true,
      duration: 1.8,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1,
      infinite: false,
      autoResize: true,
      anchors: true,
      stopInertiaOnNavigate: true,
      prevent: (node) => {
        return (
          node instanceof Element &&
          (node.hasAttribute("data-lenis-prevent") ||
            node.tagName === "TEXTAREA" ||
            node.tagName === "INPUT")
        )
      },
    })

    lenisRef.current = lenis
    if (typeof window !== "undefined") {
      window.__lenis = lenis
    }

    return () => {
      lenis.destroy()
      lenisRef.current = null
      if (typeof window !== "undefined") {
        window.__lenis = null
      }
    }
  }, [])

  // Sync scroll on route changes
  useEffect(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true })
    }
  }, [pathname])

  return <>{children}</>
}
