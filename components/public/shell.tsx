import { Header } from "@/components/public/header"
import { getSiteSettings } from "@/lib/queries"
import { SmoothScroll } from "@/components/public/smooth-scroll"

export async function Shell({ children, footer = true }: { children: React.ReactNode; footer?: boolean }) {
  const settings = await getSiteSettings()
  return (
    <SmoothScroll>
      <div className="relative min-h-screen bg-[#F2EDE4] text-[#252525]">
        <a href="#main" className="sr-only focus:not-sr-only">Lewati ke konten</a>
        <Header />
        <main id="main" className={footer ? "pt-24" : undefined}>{children}</main>
        {footer && <footer className="mx-auto mt-24 flex max-w-7xl justify-between border-t border-black/20 px-6 py-8 text-sm"><span>{settings?.footer_text || settings?.site_name}</span><a href="#main">Kembali ke atas ↑</a></footer>}
      </div>
    </SmoothScroll>
  )
}
