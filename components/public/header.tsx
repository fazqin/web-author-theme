"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import { motion, AnimatePresence } from "motion/react"
import type { Tables } from "@/src/types/database"
import { usePageTransition } from "@/components/public/page-transition"

function AsteriskIcon({ className }: { className: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 100" fill="currentColor" className={className}>
      <polygon points="100,42.4 68.2,42.4 90.7,20 80,9.3 57.6,31.8 57.6,0 42.4,0 42.4,31.8 20,9.3 9.3,20 31.8,42.4 0,42.4 0,57.6 31.8,57.6 9.3,80 20,90.7 42.4,68.2 42.4,100 57.6,100 57.6,68.2 80,90.7 90.7,80 68.2,57.6 100,57.6" />
    </svg>
  )
}

interface HeaderProps {
  profile?: Tables<"profile"> | null
  contacts?: Tables<"contact_links">[]
}

export function Header({ profile, contacts = [] }: HeaderProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [hoveredHref, setHoveredHref] = useState<string | null>(null)
  const pathname = usePathname()
  const { navigateTo } = usePageTransition()

  // Dynamic profile contact information
  const emailContact = contacts.find((c) => c.kind === "email")
  const email = emailContact?.url
    ? emailContact.url.replace(/^mailto:/i, "").split("?")[0]
    : "fazaya199@gmail.com"

  const githubContact = contacts.find((c) => c.kind === "github")
  const githubUrl = githubContact?.url || "https://github.com/fazaqin"

  const linkedinContact = contacts.find((c) => c.kind === "linkedin")
  const linkedinUrl = linkedinContact?.url || "https://linkedin.com/in/fazaqin"

  // Lock body scroll while drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = ""
    }
    return () => {
      document.body.style.overflow = ""
    }
  }, [isOpen])

  // Close drawer on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        setIsOpen(false)
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [isOpen])

  // Close drawer when pathname changes
  useEffect(() => {
    setIsOpen(false)
  }, [pathname])

  const handleNavClick = (href: string) => {
    setIsOpen(false)
    navigateTo(href)
  }

  const navItems = [
    { href: "/", label: "Beranda" },
    { href: "/projects", label: "Projects" },
    { href: "/articles", label: "Artikel" },
    { href: "/#contact", label: "Kontak" },
  ]

  return (
    <>
      {/* Top Header Controls (Normal Layer tanpa mix-blend-difference agar warna tidak terbalik) */}
      <header
        id="top"
        className="fixed top-0 inset-x-0 z-[60] flex items-center justify-end px-5 py-5 sm:px-6 sm:py-6 md:px-10 md:py-8 pointer-events-none"
      >
        <div className="flex items-center gap-2 sm:gap-3.5 pointer-events-auto">
          <Link
            href="/#contact"
            onClick={(e) => {
              if (isOpen) setIsOpen(false)
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault()
                handleNavClick("/#contact")
              }
            }}
            className={`group inline-flex items-center justify-center overflow-hidden rounded-[6px] bg-[#252525] px-3 py-2 sm:px-4 text-xs md:text-sm font-semibold text-[#F2EDE4] shadow-xs transition-colors duration-500 ease-out hover:bg-[#4A4946] active:scale-[0.98] ${
              isOpen ? "border border-[#F2EDE4]/25" : ""
            }`}
          >
            {/* Slot Kiri: Asterisk yang menyusut ke kiri saat hover */}
            <AsteriskIcon className="h-3.5 w-3.5 shrink-0 mr-2 translate-x-0 scale-100 opacity-100 overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:w-0 group-hover:mr-0 group-hover:-translate-x-2 group-hover:scale-75 group-hover:opacity-0" />

            {/* Teks Tengah */}
            <span className="whitespace-nowrap transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]">
              Talk to Faza
            </span>

            {/* Slot Kanan: Arrow right yang muncul saat hover */}
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.4}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-3.5 w-0 shrink-0 ml-0 -translate-x-2 scale-75 opacity-0 overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:w-3.5 group-hover:ml-2 group-hover:translate-x-0 group-hover:scale-100 group-hover:opacity-100"
            >
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </Link>

          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-expanded={isOpen}
            aria-label={isOpen ? "Tutup menu" : "Buka menu"}
            className={`rounded-[6px] px-4 py-2 text-xs md:text-sm font-semibold shadow-xs transition-all duration-300 active:scale-[0.98] cursor-pointer ${
              isOpen
                ? "border border-[#F2EDE4]/30 bg-[#F2EDE4] text-[#252525] hover:bg-white"
                : "border border-[#252525]/20 bg-[#E9E2D5] text-[#252525] hover:bg-[#dfd7c8]"
            }`}
          >
            {isOpen ? "Close" : "Menu"}
          </button>
        </div>
      </header>

      {/* Drawer & Backdrop */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop Kiri */}
            <motion.div
              key="drawer-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 z-40 bg-[#252525]/25 backdrop-blur-md"
              aria-hidden="true"
            />

            {/* Panel Drawer Kanan */}
            <motion.aside
              key="drawer-panel"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="fixed top-0 right-0 z-50 h-dvh w-full sm:w-[400px] md:w-[38vw] max-w-[520px] overflow-y-auto bg-[#252525] text-[#F2EDE4] flex flex-col justify-between p-6 sm:p-8 md:p-10 shadow-2xl"
              aria-label="Menu navigasi"
            >
              {/* Bagian Atas: Daftar Tautan Navigasi */}
              <div className="pt-20 sm:pt-24">
                <nav aria-label="Navigasi drawer" className="flex flex-col gap-6 md:gap-7">
                  {navItems.map((item) => {
                    const isHovered = hoveredHref === item.href
                    const isActive =
                      !hoveredHref &&
                      (item.href === "/"
                        ? pathname === "/"
                        : item.href.startsWith("/#")
                        ? false
                        : pathname.startsWith(item.href))
                    const isHighlighted = isHovered || isActive

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={(e) => {
                          if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                            e.preventDefault()
                            handleNavClick(item.href)
                          }
                        }}
                        onMouseEnter={() => setHoveredHref(item.href)}
                        onMouseLeave={() => setHoveredHref(null)}
                        className="group flex items-center justify-between text-left text-2xl md:text-[28px] font-semibold tracking-tight text-[#F2EDE4] transition-colors cursor-pointer"
                      >
                        <span
                          className={`transition-all ${
                            isHighlighted
                              ? "underline underline-offset-4"
                              : "opacity-80 group-hover:opacity-100"
                          }`}
                        >
                          {item.label}
                        </span>
                        {isHighlighted && (
                          <AsteriskIcon className="w-3.5 h-3.5 text-[#F2EDE4] shrink-0" />
                        )}
                      </Link>
                    )
                  })}
                </nav>
              </div>

              {/* Bagian Bawah: Email & Social Links */}
              <div className="border-t border-[#F2EDE4]/10 pt-5 mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-xs text-[#F2EDE4]/75">
                <a
                  href={`mailto:${email}`}
                  className="hover:text-[#F2EDE4] transition-colors truncate max-w-full sm:max-w-[45%]"
                >
                  {email}
                </a>
                <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 shrink-0">
                  <a
                    href={githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#F2EDE4] transition-colors"
                  >
                    GitHub
                  </a>
                  <span className="opacity-30">/</span>
                  <a
                    href={linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#F2EDE4] transition-colors"
                  >
                    LinkedIn
                  </a>
                  <span className="opacity-30">/</span>
                  <Link
                    href="/#contact"
                    onClick={(e) => {
                      if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                        e.preventDefault()
                        handleNavClick("/#contact")
                      }
                    }}
                    className="hover:text-[#F2EDE4] transition-colors cursor-pointer"
                  >
                    Talk to Faza
                  </Link>
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
