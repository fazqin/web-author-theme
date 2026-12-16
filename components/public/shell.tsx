import { Header } from "@/components/public/header"
import { getContacts, getProfile, getSiteSettings } from "@/lib/queries"
import { SmoothScroll } from "@/components/public/smooth-scroll"

export async function Shell({ children, footer = true }: { children: React.ReactNode; footer?: boolean }) {
  const [settings, profile, contacts] = await Promise.all([
    getSiteSettings(),
    getProfile(),
    getContacts(),
  ])
  return (
    <SmoothScroll>
      <div className="relative min-h-screen overflow-x-clip bg-[#F2EDE4] text-[#252525]">
        <a href="#main" className="sr-only focus:not-sr-only">Lewati ke konten</a>
        <Header profile={profile} contacts={contacts} />
        <main id="main">{children}</main>
        {footer && <footer className="mx-auto mt-16 md:mt-24 flex max-w-7xl flex-wrap justify-between gap-4 border-t border-black/20 px-5 sm:px-6 py-8 text-sm"><span>{settings?.footer_text || settings?.site_name}</span><a href="#main">Kembali ke atas ↑</a></footer>}
      </div>
    </SmoothScroll>
  )
}
