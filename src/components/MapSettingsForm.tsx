'use client'

import { useState, useTransition } from 'react'

import type { AppSettings } from '@/lib/types'

export function MapSettingsForm({
  settings,
  updateMapSettingsAction,
}: {
  settings: AppSettings
  updateMapSettingsAction: (formData: FormData) => Promise<{ success: boolean; message: string }>
}) {
  const [isPending, startTransition] = useTransition()
  const [message, setMessage] = useState<string | null>(null)
  const [latitude, setLatitude] = useState(settings.default_map_latitude)
  const [longitude, setLongitude] = useState(settings.default_map_longitude)
  const [zoom, setZoom] = useState(settings.default_map_zoom)

  return (
    <section className="surface rounded-[2rem] p-5 sm:p-7">
      <div className="space-y-2">
        <h2 className="text-lg font-semibold text-[var(--color-foreground)]">Default map region</h2>
        <p className="text-sm text-[var(--color-muted-foreground)]">
          This fallback region is used for the public campus map and for the initial admin geotagging
          view before a live location or specific plant coordinates are available.
        </p>
      </div>

      <form
        action={(formData) => {
          startTransition(async () => {
            const result = await updateMapSettingsAction(formData)
            setMessage(result.message)
          })
        }}
        className="mt-5 grid gap-4 md:grid-cols-[1fr_1fr_160px_auto]"
      >
        <label className="flex flex-col gap-2 text-sm font-medium text-[var(--color-muted-foreground)]">
          Default latitude
          <input
            className="rounded-2xl border border-[var(--color-border)] bg-white px-4 py-3 text-[var(--color-foreground)] outline-none"
            name="default_map_latitude"
            onChange={(event) => setLatitude(Number(event.target.value))}
            step="0.000001"
            type="number"
            value={latitude}
          />
        </label>
        <label className="flex flex-col gap-2 text-sm font-medium text-[var(--color-muted-foreground)]">
          Default longitude
          <input
            className="rounded-2xl border border-[var(--color-border)] bg-white px-4 py-3 text-[var(--color-foreground)] outline-none"
            name="default_map_longitude"
            onChange={(event) => setLongitude(Number(event.target.value))}
            step="0.000001"
            type="number"
            value={longitude}
          />
        </label>
        <label className="flex flex-col gap-2 text-sm font-medium text-[var(--color-muted-foreground)]">
          Default zoom
          <input
            className="rounded-2xl border border-[var(--color-border)] bg-white px-4 py-3 text-[var(--color-foreground)] outline-none"
            max="18"
            min="1"
            name="default_map_zoom"
            onChange={(event) => setZoom(Number(event.target.value))}
            type="number"
            value={zoom}
          />
        </label>
        <div className="flex items-end">
          <button
            className="w-full rounded-full bg-[var(--color-primary)] px-4 py-3 text-sm font-semibold text-[var(--color-primary-foreground)]"
            disabled={isPending}
            type="submit"
          >
            {isPending ? 'Saving...' : 'Save region'}
          </button>
        </div>
      </form>

      {message ? (
        <p className="mt-4 text-sm text-[var(--color-muted-foreground)]">{message}</p>
      ) : null}
    </section>
  )
}
