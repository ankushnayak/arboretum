'use client'

import { useMemo, useState } from 'react'
import { Download, Pencil } from 'lucide-react'

import { DeletePlantButton } from '@/components/DeletePlantButton'
import { PlantForm } from '@/components/PlantForm'
import { QRCodeGenerator } from '@/components/QRCodeGenerator'
import type { AppSettings, Plant, UserRole } from '@/lib/types'

type FormState = {
  success: boolean
  message: string
  fieldErrors?: Record<string, string[] | undefined>
}

type AdminTableProps = {
  plants: Plant[]
  role: UserRole
  settings: AppSettings
  updatePlantAction: (formData: FormData) => Promise<FormState>
  deletePlantAction: (formData: FormData) => Promise<FormState>
  suggestMetadataAction: (
    formData: FormData,
  ) => Promise<{
    success: boolean
    message: string
    data?: {
      name: string
      local_name: string
      scientific_name: string
      description: string
      tags: string[]
    }
  }>
}

export function AdminTable({
  plants,
  role,
  settings,
  updatePlantAction,
  deletePlantAction,
  suggestMetadataAction,
}: AdminTableProps) {
  const [query, setQuery] = useState('')
  const [selectedPlantId, setSelectedPlantId] = useState<string | null>(plants[0]?.id ?? null)

  const filteredPlants = useMemo(() => {
    const normalized = query.trim().toLowerCase()

    if (!normalized) {
      return plants
    }

    return plants.filter((plant) =>
      [plant.name, plant.local_name, plant.scientific_name, plant.tags.join(' ')].some((field) =>
        field.toLowerCase().includes(normalized),
      ),
    )
  }, [plants, query])

  const selectedPlant =
    filteredPlants.find((plant) => plant.id === selectedPlantId) ?? filteredPlants[0] ?? null

  return (
    <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
      <section className="surface rounded-[2rem] p-5 sm:p-7">
        <div className="flex flex-col gap-4 border-b border-[var(--color-border)] pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[var(--color-foreground)]">Plant inventory</h2>
            <p className="text-sm text-[var(--color-muted-foreground)]">
              Search, edit, export, and review engagement across all mapped specimens.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              className="rounded-full border border-[var(--color-border)] bg-white px-4 py-2 text-sm outline-none"
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by name, local name, species, or tag"
              value={query}
            />
            <a
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--color-muted)] px-4 py-2 text-sm font-semibold text-[var(--color-foreground)]"
              href="/api/plants/export"
            >
              <Download className="size-4" />
              Export CSV
            </a>
          </div>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="min-w-full border-separate border-spacing-y-3 text-left text-sm">
            <thead>
              <tr className="text-xs uppercase tracking-[0.2em] text-[var(--color-muted-foreground)]">
                <th className="px-3">Plant</th>
                <th className="px-3">Tags</th>
                <th className="px-3">Scans</th>
                <th className="px-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredPlants.length ? (
                filteredPlants.map((plant) => (
                  <tr
                    key={plant.id}
                    className={`rounded-2xl bg-white ${
                      selectedPlant?.id === plant.id ? 'ring-2 ring-[var(--color-accent)]' : ''
                    }`}
                  >
                    <td className="rounded-l-2xl px-3 py-4">
                      <button
                        className="text-left"
                        onClick={() => setSelectedPlantId(plant.id)}
                        type="button"
                      >
                        <p className="font-semibold text-[var(--color-foreground)]">{plant.name}</p>
                        {plant.local_name ? (
                          <p className="text-xs text-[var(--color-muted-foreground)]">
                            Local: {plant.local_name}
                          </p>
                        ) : null}
                        <p className="text-xs italic text-[var(--color-muted-foreground)]">
                          {plant.scientific_name}
                        </p>
                      </button>
                    </td>
                    <td className="px-3 py-4">
                      <div className="flex flex-wrap gap-1">
                        {plant.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full bg-[var(--color-muted)] px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--color-muted-foreground)]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-3 py-4 font-semibold text-[var(--color-foreground)]">
                      {plant.visit_count.toLocaleString()}
                    </td>
                    <td className="rounded-r-2xl px-3 py-4">
                      <div className="flex gap-2">
                        <button
                          className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] px-3 py-2"
                          onClick={() => setSelectedPlantId(plant.id)}
                          type="button"
                        >
                          <Pencil className="size-4" />
                          Edit
                        </button>
                        {role === 'super_admin' ? (
                          <DeletePlantButton
                            deletePlantAction={deletePlantAction}
                            plantId={plant.id}
                          />
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr className="bg-white">
                  <td
                    className="rounded-2xl px-4 py-8 text-center text-sm text-[var(--color-muted-foreground)]"
                    colSpan={4}
                  >
                    No plants match that search yet. Try a different name, tag, or species.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <div className="space-y-6">
        {selectedPlant ? (
          <>
            <PlantForm
              key={selectedPlant.id}
              mode="edit"
              plant={selectedPlant}
              settings={settings}
              suggestMetadataAction={suggestMetadataAction}
              submitAction={updatePlantAction}
            />
            <QRCodeGenerator
              localName={selectedPlant.local_name}
              name={selectedPlant.name}
              plantId={selectedPlant.id}
              scientificName={selectedPlant.scientific_name}
            />
          </>
        ) : (
          <div className="surface rounded-[2rem] p-8 text-sm text-[var(--color-muted-foreground)]">
            No plants match the current search.
          </div>
        )}
      </div>
    </div>
  )
}
