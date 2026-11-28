import type { Metadata } from "next"
import Script from "next/script"
import { siteUrl } from "@/lib/site"
import { getSiteSettings } from "@/lib/queries"
import { FixedAsterisk } from "@/components/public/fixed-asterisk"
import { PageTransitionProvider } from "@/components/public/page-transition"
import { AnimatedFavicon } from "@/components/public/animated-favicon"
import "./globals.css"

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings()
  const title = settings?.meta_title || settings?.site_name || "Portofolio"
  return { metadataBase: new URL(siteUrl), title: { default: title, template: `%s | ${title}` }, description: settings?.meta_description, alternates: { canonical: "/" }, openGraph: { title, description: settings?.meta_description || undefined, images: settings?.og_image_url ? [settings.og_image_url] : [] } }
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="id" className="antialiased">
      <body>
        <div id="top" className="absolute top-0 left-0 h-0 w-0 pointer-events-none" />
        <div
          aria-hidden="true"
          className="noise-overlay pointer-events-none fixed inset-0 z-[9999] select-none"
        />
        <Script
          type="module"
          src="https://ajax.googleapis.com/ajax/libs/model-viewer/4.0.0/model-viewer.min.js"
          strategy="afterInteractive"
        />
        <Script
          id="sw-cache-cleaner"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `if('serviceWorker' in navigator){navigator.serviceWorker.getRegistrations().then(function(regs){for(var r of regs){r.unregister();}});if('caches' in window){caches.keys().then(function(keys){for(var k of keys){if(k.includes('precache')||k.includes('workbox')||k.includes('sw'))caches.delete(k);}});}}`,
          }}
        />
        <AnimatedFavicon />
        <FixedAsterisk />
        <PageTransitionProvider>
          {children}
        </PageTransitionProvider>
      </body>
    </html>
  )
}
