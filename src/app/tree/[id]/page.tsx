import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { DistanceFromUser } from '@/components/DistanceFromUser'
import { PlantMap } from '@/components/PlantMap'
import { VisitTracker } from '@/components/VisitTracker'
import { getPlantById } from '@/lib/queries'
import { toGoogleMapsUrl } from '@/lib/utils'

export const revalidate = 300

export default async function PlantPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const plant = await getPlantById(id)

  if (!plant) {
    notFound()
  }

  return (
    <div className="page-shell space-y-6">
      <VisitTracker plantId={plant.id} />
      <section className="surface rounded-[2.5rem] px-6 py-8 sm:px-8">
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {plant.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-[var(--color-accent)] px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-foreground)]"
              >
                {tag}
              </span>
            ))}
          </div>
          <div>
            <h1 className="font-serif text-4xl font-semibold text-[var(--color-foreground)] sm:text-5xl">
              {plant.name}
            </h1>
            {plant.local_name ? (
              <p className="mt-2 text-base text-[var(--color-foreground)]">
                Local name: {plant.local_name}
              </p>
            ) : null}
            <p className="mt-2 text-lg italic text-[var(--color-muted-foreground)]">
              {plant.scientific_name}
            </p>
          </div>
          <p className="max-w-3xl text-sm leading-7 text-[var(--color-muted-foreground)] sm:text-base">
            {plant.description}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <DistanceFromUser latitude={plant.latitude} longitude={plant.longitude} />
            <Link
              className="rounded-full bg-[var(--color-primary)] px-4 py-3 text-sm font-semibold text-[var(--color-primary-foreground)]"
              href={toGoogleMapsUrl(plant.latitude, plant.longitude)}
              rel="noreferrer"
              target="_blank"
            >
              Open location in Google Maps
            </Link>
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="surface rounded-[2rem] p-5 sm:p-6">
          <h2 className="text-lg font-semibold">Photo gallery</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {plant.images.length ? (
              plant.images.map((image, index) => (
                <div
                  key={`${image}-${index}`}
                  className="relative aspect-[4/3] overflow-hidden rounded-[1.5rem] border border-[var(--color-border)]"
                >
                  <Image
                    alt={`${plant.name} image ${index + 1}`}
                    className="object-cover"
                    fill
                    loading="lazy"
                    sizes="(max-width: 768px) 100vw, 40vw"
                    src={image}
                  />
                </div>
              ))
            ) : (
              <div className="rounded-[1.5rem] border border-dashed border-[var(--color-border)] p-8 text-sm text-[var(--color-muted-foreground)]">
                Photographs for this plant will appear here when available.
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="surface rounded-[2rem] p-5 sm:p-6">
            <h2 className="text-lg font-semibold">Location</h2>
            <p className="mt-2 text-sm text-[var(--color-muted-foreground)]">
              Latitude {plant.latitude.toFixed(6)}, longitude {plant.longitude.toFixed(6)}
            </p>
            <div className="mt-4">
              <PlantMap
                latitude={plant.latitude}
                longitude={plant.longitude}
                name={plant.name}
              />
            </div>
          </div>

          <div className="surface rounded-[2rem] p-5 sm:p-6">
            <h2 className="text-lg font-semibold">Visitor activity</h2>
            <p className="mt-2 text-sm text-[var(--color-muted-foreground)]">
              This plant page has been opened or scanned {plant.visit_count.toLocaleString()} times.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
