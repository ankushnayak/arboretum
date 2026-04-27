import { ConfigErrorCard } from '@/components/ConfigErrorCard'
import { PublicStatsDashboard } from '@/components/PublicStatsDashboard'
import { getPublicDashboardStats } from '@/lib/queries'

export const revalidate = 60

export default async function DashboardPage() {
  try {
    const stats = await getPublicDashboardStats()

    return (
      <div className="page-shell space-y-6">
        <section className="surface rounded-[2.5rem] px-6 py-8 sm:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--color-muted-foreground)]">
            Public live insights
          </p>
          <h1 className="mt-3 font-serif text-4xl font-semibold text-[var(--color-foreground)] sm:text-5xl">
            See how the plant collection is growing.
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-[var(--color-muted-foreground)]">
            This public dashboard shares a live snapshot of the mapped plant collection, the most
            explored species, major milestones, and how visitors are engaging with arboretum in
            real time.
          </p>
        </section>

        <PublicStatsDashboard stats={stats} />
      </div>
    )
  } catch (error) {
    return (
      <ConfigErrorCard
        title="Public dashboard is unavailable"
        message={
          error instanceof Error
            ? error.message
            : 'The dashboard could not load because the server could not summarize plant data.'
        }
      />
    )
  }
}
