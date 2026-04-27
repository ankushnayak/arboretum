import Link from 'next/link'
import { Leaf, MapPinned, QrCode, ShieldCheck } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="page-shell space-y-8">
      <section className="surface overflow-hidden rounded-[2.5rem] px-6 py-10 sm:px-10 sm:py-14">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div className="space-y-6">
            <span className="inline-flex rounded-full bg-[var(--color-accent)] px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-[var(--color-foreground)]">
              Open source biodiversity explorer
            </span>
            <div className="space-y-4">
              <h1 className="max-w-3xl font-serif text-5xl font-semibold leading-none text-[var(--color-foreground)] sm:text-6xl">
                Document plants, share field knowledge, and invite the community to contribute.
              </h1>
              <p className="max-w-2xl text-base leading-7 text-[var(--color-muted-foreground)] sm:text-lg">
                arboretum is a reusable open source app for campuses, gardens, trails, and local
                biodiversity projects. It combines an interactive map, QR-enabled signage, public
                plant pages, and admin tools for maintaining a living collection.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                className="inline-flex items-center justify-center rounded-full bg-[var(--color-primary)] px-6 py-3 text-sm font-semibold text-[var(--color-primary-foreground)]"
                href="/map"
              >
                Start exploring
              </Link>
              <Link
                className="inline-flex items-center justify-center rounded-full border border-[var(--color-border)] bg-white px-6 py-3 text-sm font-semibold"
                href="/dashboard"
              >
                View live stats
              </Link>
              <Link
                className="inline-flex items-center justify-center rounded-full border border-[var(--color-border)] bg-white px-6 py-3 text-sm font-semibold"
                href="/admin"
              >
                Staff sign in
              </Link>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {[
              {
                icon: MapPinned,
                title: 'Interactive plant map',
                text: 'Browse mapped trees and plants, filter by type or theme, and open plant profiles in a tap.',
              },
              {
                icon: QrCode,
                title: 'QR-based learning',
                text: 'Scan a code near a plant to open its page with names, photos, context, and location on mobile.',
              },
              {
                icon: ShieldCheck,
                title: 'Trusted information',
                text: 'Plant records are curated by authorized contributors to support learning, public engagement, and stewardship.',
              },
              {
                icon: Leaf,
                title: 'Living collection archive',
                text: 'Build a lasting digital record of local biodiversity for a campus, arboretum, trail, or garden.',
              },
            ].map((item) => (
              <div key={item.title} className="surface rounded-[2rem] p-5">
                <item.icon className="size-8 text-[var(--color-primary)]" />
                <h2 className="mt-4 text-lg font-semibold text-[var(--color-foreground)]">
                  {item.title}
                </h2>
                <p className="mt-2 text-sm leading-6 text-[var(--color-muted-foreground)]">
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
