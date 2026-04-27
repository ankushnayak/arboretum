import { CampusMap } from '@/components/CampusMap'
import { ConfigErrorCard } from '@/components/ConfigErrorCard'
import { getAppSettings, getPlants } from '@/lib/queries'

export const revalidate = 300

export default async function CampusMapPage() {
  try {
    const plants = await getPlants()
    const settings = await getAppSettings()

    return (
      <div className="page-shell space-y-6">
        <section className="surface rounded-[2.5rem] px-6 py-8 sm:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--color-muted-foreground)]">
            Public plant map
          </p>
          <h1 className="mt-3 font-serif text-4xl font-semibold text-[var(--color-foreground)] sm:text-5xl">
            Explore documented plants across the collection.
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-[var(--color-muted-foreground)]">
            Use the map to discover documented trees and plants, filter by plant type or theme,
            and open detailed pages for species information, images, and directions.
          </p>
        </section>

        <CampusMap plants={plants} settings={settings} />
      </div>
    )
  } catch (error) {
    return (
      <ConfigErrorCard
        title="Plant map is unavailable"
        message={
          error instanceof Error
            ? error.message
            : 'The plant map could not load because the server could not read plant data.'
        }
      />
    )
  }
}
