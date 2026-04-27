import Link from 'next/link'

import type { PublicDashboardStats } from '@/lib/types'

function formatMilestone(value: number, step: number) {
  if (value <= 0) {
    return '0'
  }

  if (value < step) {
    return value.toLocaleString()
  }

  const rounded = Math.floor(value / step) * step
  return rounded < value ? `${rounded.toLocaleString()}+` : rounded.toLocaleString()
}

export function PublicStatsDashboard({
  stats,
}: {
  stats: PublicDashboardStats
}) {
  const tagPeak = Math.max(...stats.topTags.map((tag) => tag.count), 1)
  const plantOfWeek = stats.plantOfWeek
  const spotlight = stats.featuredPlant

  return (
    <div className="space-y-6">
      <section className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <article className="surface overflow-hidden rounded-[2.5rem] p-6 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-muted-foreground)]">
            Plant of the week
          </p>
          {plantOfWeek ? (
            <div className="mt-4 space-y-5">
              <div className="space-y-3">
                <h2 className="font-serif text-4xl font-semibold leading-tight text-[var(--color-foreground)]">
                  {plantOfWeek.name}
                </h2>
                {plantOfWeek.local_name ? (
                  <p className="text-lg font-semibold text-[var(--color-primary)]">
                    {plantOfWeek.local_name}
                  </p>
                ) : null}
                <p className="text-lg italic text-[var(--color-muted-foreground)]">
                  {plantOfWeek.scientific_name}
                </p>
              </div>
              <p className="max-w-3xl text-sm leading-7 text-[var(--color-muted-foreground)]">
                {truncateText(plantOfWeek.description, 260)}
              </p>
              <div className="flex flex-wrap gap-2">
                {plantOfWeek.tags.slice(0, 5).map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-[var(--color-accent)] px-3 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-foreground)]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <div className="rounded-[1.5rem] border border-[var(--color-border)] bg-white/70 px-4 py-3">
                  <p className="text-xs uppercase tracking-[0.14em] text-[var(--color-muted-foreground)]">
                    Weekly highlight
                  </p>
                  <p className="mt-1 text-2xl font-semibold text-[var(--color-foreground)]">
                    {plantOfWeek.visit_count.toLocaleString()} visits
                  </p>
                </div>
                <Link
                  className="rounded-full bg-[var(--color-primary)] px-5 py-3 text-sm font-semibold text-[var(--color-primary-foreground)]"
                  href={`/tree/${plantOfWeek.id}`}
                >
                  View full plant story
                </Link>
              </div>
            </div>
          ) : (
            <p className="mt-4 text-sm text-[var(--color-muted-foreground)]">
              A curated plant of the week will appear here once campus staff select one.
            </p>
          )}
        </article>

        <article className="surface rounded-[2.5rem] p-6 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-muted-foreground)]">
            Milestones and awareness
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-[var(--color-foreground)]">
            Why this explorer matters
          </h2>
          <div className="mt-5 grid gap-3">
            {[
              {
                value: stats.milestoneScans || stats.totalScans,
                label: 'public interactions reached',
              },
              {
                value: stats.milestonePlants || stats.totalPlants,
                label: 'plants mapped for learning',
              },
              {
                value: stats.milestoneImages || stats.plantsWithImages,
                label: 'records illustrated with photographs',
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-[1.5rem] border border-[var(--color-border)] bg-white/70 px-4 py-4"
              >
                <p className="font-serif text-3xl font-semibold text-[var(--color-foreground)]">
                  {formatMilestone(
                    item.value,
                    item.label === 'public interactions reached'
                      ? 100
                      : 10,
                  )}
                </p>
                <p className="mt-1 text-sm leading-6 text-[var(--color-muted-foreground)]">
                  {item.label}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-[1.75rem] bg-[linear-gradient(180deg,rgba(200,219,157,0.35),rgba(255,255,255,0.8))] p-5">
            <p className="text-sm leading-7 text-[var(--color-foreground)]">
              Every scan turns a campus walk into a moment of discovery. By making plants easier to
              identify and understand, the flora explorer helps connect biodiversity, local knowledge,
              and environmental awareness with everyday life on campus.
            </p>
          </div>
        </article>
      </section>

      <section className="surface overflow-hidden rounded-[2rem] p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-muted-foreground)]">
          Most visited right now
        </p>
        {spotlight ? (
          <div className="mt-4 grid gap-5 lg:grid-cols-[1fr_auto] lg:items-center">
            <div className="space-y-3">
              <h2 className="font-serif text-3xl font-semibold leading-tight text-[var(--color-foreground)]">
                {spotlight.name}
              </h2>
              {spotlight.local_name ? (
                <p className="text-lg font-semibold text-[var(--color-primary)]">
                  {spotlight.local_name}
                </p>
              ) : null}
              <p className="text-lg italic text-[var(--color-muted-foreground)]">
                {spotlight.scientific_name}
              </p>
              <p className="max-w-3xl text-sm leading-7 text-[var(--color-muted-foreground)]">
                {truncateText(spotlight.description, 220)}
              </p>
            </div>
            <div className="rounded-[1.75rem] border border-[var(--color-border)] bg-white/70 px-6 py-5 text-center">
              <p className="text-xs uppercase tracking-[0.14em] text-[var(--color-muted-foreground)]">
                Current public visits
              </p>
              <p className="mt-2 font-serif text-4xl font-semibold text-[var(--color-foreground)]">
                {spotlight.visit_count.toLocaleString()}
              </p>
              <Link
                className="mt-4 inline-flex rounded-full bg-[var(--color-primary)] px-5 py-3 text-sm font-semibold text-[var(--color-primary-foreground)]"
                href={`/tree/${spotlight.id}`}
              >
                Open most visited plant
              </Link>
            </div>
          </div>
        ) : (
          <p className="mt-4 text-sm text-[var(--color-muted-foreground)]">
            Visitor activity will surface here as more plants are explored.
          </p>
        )}
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: 'Mapped plants',
            value: stats.totalPlants.toLocaleString(),
            detail: 'Documented across the collection',
          },
          {
            label: 'Public scans',
            value: stats.totalScans.toLocaleString(),
            detail: 'QR scans and plant page visits',
          },
          {
            label: 'Plant themes',
            value: stats.totalTags.toLocaleString(),
            detail: 'Unique tags used in the collection',
          },
          {
            label: 'Avg. scans per plant',
            value: stats.averageScansPerPlant.toFixed(1),
            detail: 'A snapshot of visitor curiosity',
          },
        ].map((item) => (
          <article key={item.label} className="surface rounded-[2rem] p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-muted-foreground)]">
              {item.label}
            </p>
            <p className="mt-3 font-serif text-4xl font-semibold text-[var(--color-foreground)]">
              {item.value}
            </p>
            <p className="mt-2 text-sm leading-6 text-[var(--color-muted-foreground)]">
              {item.detail}
            </p>
          </article>
        ))}
      </section>

      <section className="surface rounded-[2rem] p-5 sm:p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-muted-foreground)]">
          Biodiversity snapshot
        </p>
        <h2 className="mt-2 text-2xl font-semibold text-[var(--color-foreground)]">
          A quick story of the living archive
        </h2>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {stats.biodiversitySnapshot.map((item) => (
            <article
              key={item.label}
              className="rounded-[1.5rem] border border-[var(--color-border)] bg-white/70 p-5"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-primary)]">
                {item.label}
              </p>
              <p className="mt-3 font-serif text-4xl font-semibold text-[var(--color-foreground)]">
                {item.value.toLocaleString()}
              </p>
              <p className="mt-3 text-sm leading-6 text-[var(--color-muted-foreground)]">
                {item.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <article className="surface rounded-[2rem] p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-muted-foreground)]">
                Most explored plants
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-[var(--color-foreground)]">
                What visitors are scanning most
              </h2>
            </div>
          </div>

          <div className="mt-5 space-y-3">
            {stats.topPlants.map((plant, index) => (
              <Link
                key={plant.id}
                className="flex items-center justify-between gap-4 rounded-[1.5rem] border border-[var(--color-border)] bg-white/70 px-4 py-4 transition hover:bg-white"
                href={`/tree/${plant.id}`}
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-primary)]">
                    #{index + 1}
                  </p>
                  <p className="truncate text-lg font-semibold text-[var(--color-foreground)]">
                    {plant.name}
                  </p>
                  {plant.local_name ? (
                    <p className="truncate text-sm text-[var(--color-foreground)]">
                      {plant.local_name}
                    </p>
                  ) : null}
                  <p className="truncate text-sm italic text-[var(--color-muted-foreground)]">
                    {plant.scientific_name}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-2xl font-semibold text-[var(--color-foreground)]">
                    {plant.visit_count.toLocaleString()}
                  </p>
                  <p className="text-xs uppercase tracking-[0.14em] text-[var(--color-muted-foreground)]">
                    Visits
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </article>

        <article className="surface rounded-[2rem] p-5 sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-muted-foreground)]">
            Collection coverage
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-[var(--color-foreground)]">
            How rich the digital archive is
          </h2>

          <div className="mt-6 space-y-5">
            <CoverageMeter
              label="Plants with photographs"
              value={stats.plantsWithImages}
              total={stats.totalPlants}
            />
            <CoverageMeter
              label="Plants with local names"
              value={stats.plantsWithLocalNames}
              total={stats.totalPlants}
            />
          </div>

          <div className="mt-8">
            <p className="text-sm font-semibold text-[var(--color-foreground)]">
              Most common plant tags
            </p>
            <div className="mt-4 space-y-3">
              {stats.topTags.map((tag) => (
                <div key={tag.tag}>
                  <div className="mb-1 flex items-center justify-between gap-4">
                    <span className="text-sm font-medium capitalize text-[var(--color-foreground)]">
                      {tag.tag}
                    </span>
                    <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-muted-foreground)]">
                      {tag.count}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[var(--color-muted)]">
                    <div
                      className="h-2 rounded-full bg-[var(--color-primary)]"
                      style={{ width: `${(tag.count / tagPeak) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </article>
      </section>

      <section className="surface rounded-[2rem] p-5 sm:p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-muted-foreground)]">
          Recently added
        </p>
        <h2 className="mt-2 text-2xl font-semibold text-[var(--color-foreground)]">
          New additions to the flora explorer
        </h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          {stats.latestPlants.map((plant) => (
            <Link
              key={plant.id}
              className="rounded-[1.5rem] border border-[var(--color-border)] bg-white/70 p-4 transition hover:bg-white"
              href={`/tree/${plant.id}`}
            >
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-primary)]">
                {new Date(plant.created_at).toLocaleDateString()}
              </p>
              <p className="mt-2 text-lg font-semibold text-[var(--color-foreground)]">
                {plant.name}
              </p>
              {plant.local_name ? (
                <p className="mt-1 text-sm text-[var(--color-foreground)]">{plant.local_name}</p>
              ) : null}
              <p className="mt-1 text-sm italic text-[var(--color-muted-foreground)]">
                {plant.scientific_name}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}

function truncateText(text: string, maxLength: number) {
  if (text.length <= maxLength) {
    return text
  }

  return `${text.slice(0, maxLength).trimEnd()}...`
}

function CoverageMeter({
  label,
  value,
  total,
}: {
  label: string
  value: number
  total: number
}) {
  const percentage = total ? Math.round((value / total) * 100) : 0

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-4">
        <span className="text-sm font-medium text-[var(--color-foreground)]">{label}</span>
        <span className="text-sm font-semibold text-[var(--color-foreground)]">
          {value}/{total} ({percentage}%)
        </span>
      </div>
      <div className="h-3 rounded-full bg-[var(--color-muted)]">
        <div
          className="h-3 rounded-full bg-[linear-gradient(90deg,#8fbf5b,#1f5c3c)]"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}
