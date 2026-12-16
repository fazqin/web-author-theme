"use client"

import type { Tables } from "@/src/types/database"

export function Footer({
  profile,
  contacts,
  settings,
}: {
  profile: Tables<"profile"> | null
  contacts: Tables<"contact_links">[]
  settings: Tables<"site_settings"> | null
}) {
  const emailContact = contacts.find((contact) => contact.kind === "email")
  const emailAddress = emailContact?.url
    ? emailContact.url.replace(/^mailto:/i, "").split("?")[0]
    : "fazaya199@gmail.com"
  const mailtoHref = `mailto:${emailAddress}?subject=Hello%20Faza!`
  const resumeUrl = profile?.cv_url || "#"

  const handleScrollToTop = (e: React.MouseEvent) => {
    e.preventDefault()
    if (typeof window !== "undefined") {
      if (window.__lenis) {
        window.__lenis.scrollTo(0, { duration: 1.6 })
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" })
      }
    }
  }

  return (
    <footer id="contact" className="relative overflow-hidden bg-[#252525] text-[#f2ede4]">
      <div className="mx-auto max-w-7xl px-5 pt-14 pb-10 sm:px-6 md:px-10 md:pt-24 md:pb-16">
        {/* Top bar with back to top button */}
        <div className="flex items-center justify-end">
          <button
            type="button"
            onClick={handleScrollToTop}
            aria-label="Kembali ke atas"
            title="Kembali ke atas"
            className="group flex h-12 w-12 cursor-pointer items-center justify-center rounded-xl border border-[#f2ede4]/25 bg-transparent text-[#f2ede4] shadow-xs transition-all duration-300 hover:scale-105 hover:border-[#f2ede4] hover:bg-[#f2ede4] hover:text-[#252525] active:scale-95"
          >
            <svg
              className="h-5 w-5 transition-transform duration-300 group-hover:-translate-y-0.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.2}
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 10l7-7m0 0l7 7m-7-7v18" />
            </svg>
          </button>
        </div>

        {/* Center invitation & action buttons */}
        <div className="my-10 text-center md:my-20">
          <h2 className="mx-auto max-w-3xl font-display text-2xl font-medium tracking-tight text-[#f2ede4] sm:text-4xl md:text-5xl lg:text-[54px] lg:leading-[1.18]">
            Interested in collaboration or have a question? Feel free to reach out.
          </h2>

          {/* Row 1: Say hello & Resume */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4 sm:mt-10">
            <a
              href={mailtoHref}
              className="inline-flex items-center gap-2.5 rounded-lg bg-[#f2ede4] px-7 py-3.5 text-sm font-semibold text-[#252525] shadow-md transition-all hover:scale-[1.02] hover:bg-white active:scale-[0.98]"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              <span>Say hello</span>
            </a>

            <a
              href={resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#f2ede4]/30 bg-transparent px-7 py-3.5 text-sm font-semibold text-[#f2ede4] transition-all hover:scale-[1.02] hover:border-[#f2ede4] hover:bg-[#f2ede4]/10 active:scale-[0.98]"
            >
              <span>Resume</span>
              <span aria-hidden="true" className="text-xs">
                ↗
              </span>
            </a>
          </div>

          {/* Row 2: GitHub & LinkedIn (tetap di tengah) */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <a
              href="https://github.com/fazqin"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-md border border-[#f2ede4]/20 bg-[#252525]/80 px-5 py-2.5 text-xs font-medium text-[#f2ede4]/85 transition-all hover:border-[#f2ede4]/60 hover:bg-[#f2ede4]/10 hover:text-white"
            >
              <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                />
              </svg>
              <span>GitHub</span>
              <span className="text-[10px] opacity-70">↗</span>
            </a>

            <a
              href="https://linkedin.com/in/faza-qinthoro"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-md border border-[#f2ede4]/20 bg-[#252525]/80 px-5 py-2.5 text-xs font-medium text-[#f2ede4]/85 transition-all hover:border-[#f2ede4]/60 hover:bg-[#f2ede4]/10 hover:text-white"
            >
              <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.2V10.9H6.46M7.83 6.45a1.62 1.62 0 1 0 0 3.24 1.62 1.62 0 0 0 0-3.24z" />
              </svg>
              <span>LinkedIn</span>
              <span className="text-[10px] opacity-70">↗</span>
            </a>
          </div>
        </div>

        {/* Bottom Bar: "hire me!" di pojok kiri bawah */}
        <div className="mt-14 flex flex-col gap-4 border-t border-[#f2ede4]/10 pt-8 sm:flex-row sm:items-end sm:justify-between md:mt-28">
          <div>
            <span className="font-display text-4xl font-bold tracking-tight text-[#f2ede4] lowercase sm:text-5xl md:text-6xl lg:text-7xl">
              hire me!
            </span>
          </div>
          <div className="text-xs font-mono text-[#f2ede4]/40 sm:text-right">
            <span>
              © {new Date().getFullYear()} {profile?.full_name || settings?.site_name || "Faza Qinthoro"}. All rights reserved.
            </span>
          </div>
        </div>
      </div>
    </footer>
  )
}
