"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { usePageTransition } from "@/components/public/page-transition"

function AsteriskShape({ className }: { className: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 100"
      className={className}
      style={{ fill: "#DBD6CC" }}
    >
      <polygon points="100,42.4 68.2,42.4 90.7,20 80,9.3 57.6,31.8 57.6,0 42.4,0 42.4,31.8 20,9.3 9.3,20 31.8,42.4 0,42.4 0,57.6 31.8,57.6 9.3,80 20,90.7 42.4,68.2 42.4,100 57.6,100 57.6,68.2 80,90.7 90.7,80 68.2,57.6 100,57.6" />
    </svg>
  )
}

export function FixedAsterisk() {
  const pathname = usePathname()
  const { navigateTo } = usePageTransition()

  // Do not render on admin pages
  if (pathname?.startsWith("/admin")) {
    return null
  }

  return (
    <div
      className="fixed top-5 left-5 sm:top-6 sm:left-6 md:top-8 md:left-10 z-40 pointer-events-auto mix-blend-difference select-none"
      style={{ mixBlendMode: "difference" }}
    >
      <Link
        href="/"
        aria-label="Beranda"
        onClick={(e) => {
          if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && pathname !== "/") {
            e.preventDefault()
            navigateTo("/")
          }
        }}
        className="group inline-flex items-center justify-center active:scale-95 transition-transform duration-200"
      >
        <AsteriskShape className="h-8 w-8 sm:h-10 sm:w-10 md:h-11 md:w-11 transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:rotate-180" />
      </Link>
    </div>
  )
}
