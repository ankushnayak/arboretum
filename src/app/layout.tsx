import type { Metadata } from 'next'
import Link from 'next/link'
import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import { Leaf } from 'lucide-react'

import '@/styles/globals.css'

export const metadata: Metadata = {
  title: 'arboretum',
  description:
    'An open source plant collection explorer with maps, QR signage, public plant pages, and contributor-friendly infrastructure.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html data-scroll-behavior="smooth" lang="en">
      <body className="antialiased">
        <div className="app-header border-b border-[var(--color-border)] bg-white/50 backdrop-blur-xl">
          <div className="page-shell flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:py-4">
            <Link className="flex min-w-0 items-center gap-3 sm:gap-4" href="/">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--color-accent)] text-[var(--color-primary)] sm:size-12">
                <Leaf className="size-6" />
              </div>
              <div className="min-w-0">
                <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--color-muted-foreground)] sm:hidden">
                  Open source
                </span>
                <span className="hidden text-xs font-semibold uppercase tracking-[0.24em] text-[var(--color-muted-foreground)] sm:block">
                  Community plant explorer
                </span>
                <span className="block truncate font-serif text-lg font-semibold text-[var(--color-foreground)] sm:text-3xl">
                  arboretum
                </span>
                <span className="hidden text-sm text-[var(--color-muted-foreground)] sm:block">
                  Plant collections, maps, and QR signage
                </span>
              </div>
            </Link>
            <nav className="flex items-center justify-end gap-2 text-sm font-semibold text-[var(--color-foreground)] sm:gap-3">
              <Link className="rounded-full bg-white/65 px-3 py-2 hover:bg-white/80" href="/map">
                Explore Map
              </Link>
              <Link className="rounded-full bg-white/65 px-3 py-2 hover:bg-white/80" href="/dashboard">
                Live Stats
              </Link>
              <Link className="rounded-full bg-white/65 px-3 py-2 hover:bg-white/80" href="/admin">
                Admin
              </Link>
            </nav>
          </div>
        </div>
        <main className="app-main py-8 sm:py-10">{children}</main>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  )
}
