"use client"

import Link from "next/link"
import { useRef } from "react"

function Asterisk({ className }: { className: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 100" fill="currentColor" className={className}>
      <polygon points="100,42.4 68.2,42.4 90.7,20 80,9.3 57.6,31.8 57.6,0 42.4,0 42.4,31.8 20,9.3 9.3,20 31.8,42.4 0,42.4 0,57.6 31.8,57.6 9.3,80 20,90.7 42.4,68.2 42.4,100 57.6,100 57.6,68.2 80,90.7 90.7,80 68.2,57.6 100,57.6" />
    </svg>
  )
}

export function Header() {
  const dialog = useRef<HTMLDialogElement>(null)
  return (
    <header id="top" className="fixed top-0 inset-x-0 z-40 flex items-center justify-between px-6 py-6 text-[#252525] md:px-10 pointer-events-auto">
      <Link href="/" aria-label="Beranda" className="mix-blend-difference text-[#F2EDE4]">
        <Asterisk className="h-6 w-6" />
      </Link>
      <div className="flex gap-2">
        <Link href="/#contact" className="flex items-center gap-2 rounded-[4px] bg-[#252525] px-3.5 py-2 text-xs text-[#F2EDE4]">
          <Asterisk className="h-3 w-3" />Hubungi Saya
        </Link>
        <button
          type="button"
          onClick={() => dialog.current?.showModal()}
          className="rounded-[4px] border border-[#252525]/20 bg-[#E9E2D5] px-3.5 py-2 text-xs"
        >
          Menu
        </button>
      </div>
      <dialog
        ref={dialog}
        aria-label="Navigasi utama"
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-[#F2EDE4] p-6 text-[#252525] backdrop:bg-[#252525]/40 md:p-12"
      >
        <div className="flex justify-between">
          <Asterisk className="h-6 w-6" />
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            className="rounded-[4px] border border-[#252525]/20 bg-[#E9E2D5] px-3.5 py-2 text-xs"
          >
            Tutup
          </button>
        </div>
        <nav aria-label="Navigasi utama" className="flex h-[80%] flex-col justify-center gap-4 font-display text-4xl md:text-6xl">
          {[
            ["/", "Beranda"],
            ["/projects", "Projects"],
            ["/articles", "Artikel"],
            ["/#contact", "Kontak"],
          ].map(([href, label]) => (
            <Link key={href} href={href} onClick={() => dialog.current?.close()}>
              {label}
            </Link>
          ))}
        </nav>
      </dialog>
    </header>
  )
}
