'use client'

import { useState, useTransition } from 'react'

import type { Plant } from '@/lib/types'

export function PlantOfWeekForm({
  currentPlantId,
  plants,
  updatePlantOfWeekAction,
}: {
  currentPlantId: string | null
  plants: Plant[]
  updatePlantOfWeekAction: (formData: FormData) => Promise<{ success: boolean; message: string }>
}) {
  const [selectedPlantId, setSelectedPlantId] = useState(currentPlantId ?? '')
  const [message, setMessage] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  return (
    <section className="surface rounded-[2rem] p-5 sm:p-7">
      <div className="space-y-2">
        <h2 className="text-lg font-semibold text-[var(--color-foreground)]">Plant of the Week</h2>
        <p className="text-sm text-[var(--color-muted-foreground)]">
          Curate a featured plant for the public live stats page. This is separate from the
          automatically selected most-visited plant.
        </p>
      </div>

      <form
        action={(formData) => {
          startTransition(async () => {
            const result = await updatePlantOfWeekAction(formData)
            setMessage(result.message)
          })
        }}
        className="mt-5 flex flex-col gap-4 md:flex-row md:items-end"
      >
        <label className="flex-1 text-sm font-medium text-[var(--color-muted-foreground)]">
          Featured plant
          <select
            className="mt-2 w-full rounded-2xl border border-[var(--color-border)] bg-white px-4 py-3 text-[var(--color-foreground)] outline-none"
            name="plantId"
            onChange={(event) => setSelectedPlantId(event.target.value)}
            value={selectedPlantId}
          >
            <option value="">No curated plant selected</option>
            {plants.map((plant) => (
              <option key={plant.id} value={plant.id}>
                {plant.name}
                {plant.local_name ? ` (${plant.local_name})` : ''}
              </option>
            ))}
          </select>
        </label>

        <button
          className="rounded-full bg-[var(--color-primary)] px-5 py-3 text-sm font-semibold text-[var(--color-primary-foreground)]"
          disabled={isPending}
          type="submit"
        >
          {isPending ? 'Saving...' : 'Save Plant of the Week'}
        </button>
      </form>

      {message ? <p className="mt-4 text-sm text-[var(--color-muted-foreground)]">{message}</p> : null}
    </section>
  )
}
