'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet.markercluster'

import type { AppSettings, Plant } from '@/lib/types'

import 'leaflet/dist/leaflet.css'

const icon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
})

function createTagChip(tag: string) {
  const chip = document.createElement('span')
  chip.className =
    'rounded-full bg-[var(--color-muted)] px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--color-muted-foreground)]'
  chip.textContent = tag
  return chip
}

function createPopupContent(plant: Plant) {
  const wrapper = document.createElement('div')
  wrapper.className = 'space-y-2'

  const headingGroup = document.createElement('div')

  const name = document.createElement('p')
  name.className = 'font-semibold'
  name.textContent = plant.name
  headingGroup.appendChild(name)

  if (plant.local_name) {
    const localName = document.createElement('p')
    localName.className = 'text-xs text-slate-600'
    localName.textContent = `Local name: ${plant.local_name}`
    headingGroup.appendChild(localName)
  }

  const scientificName = document.createElement('p')
  scientificName.className = 'text-xs italic text-slate-600'
  scientificName.textContent = plant.scientific_name
  headingGroup.appendChild(scientificName)

  wrapper.appendChild(headingGroup)

  if (plant.tags.length) {
    const tagList = document.createElement('div')
    tagList.className = 'flex flex-wrap gap-1'
    plant.tags.forEach((tag) => tagList.appendChild(createTagChip(tag)))
    wrapper.appendChild(tagList)
  }

  const link = document.createElement('a')
  link.className =
    'inline-flex rounded-full bg-[var(--color-primary)] px-3 py-2 text-xs font-semibold text-[var(--color-primary-foreground)]'
  link.href = `/tree/${plant.id}`
  link.textContent = 'View plant details'
  wrapper.appendChild(link)

  return wrapper
}

export default function CampusMapInner({
  plants,
  settings,
}: {
  plants: Plant[]
  settings: AppSettings
}) {
  const tags = useMemo(
    () => Array.from(new Set(plants.flatMap((plant) => plant.tags))).sort(),
    [plants],
  )
  const [selectedTag, setSelectedTag] = useState<string>('all')
  const mapRef = useRef<HTMLDivElement | null>(null)
  const leafletMapRef = useRef<L.Map | null>(null)
  const clusterLayerRef = useRef<L.LayerGroup | null>(null)

  const filteredPlants = useMemo(() => {
    if (selectedTag === 'all') {
      return plants
    }

    return plants.filter((plant) => plant.tags.includes(selectedTag))
  }, [plants, selectedTag])
  const visiblePlantCount = filteredPlants.length

  useEffect(() => {
    if (!mapRef.current || leafletMapRef.current) {
      return
    }

    const initialCenter: [number, number] = plants.length
      ? [plants[0].latitude, plants[0].longitude]
      : [settings.default_map_latitude, settings.default_map_longitude]

    const map = L.map(mapRef.current, {
      zoomControl: true,
      preferCanvas: true,
    }).setView(initialCenter, plants.length ? 16 : settings.default_map_zoom)

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map)

    leafletMapRef.current = map
    clusterLayerRef.current = (L as typeof L & {
      markerClusterGroup: (options?: Record<string, unknown>) => L.LayerGroup
    }).markerClusterGroup({
      chunkedLoading: true,
      showCoverageOnHover: false,
      removeOutsideVisibleBounds: true,
    })

    map.addLayer(clusterLayerRef.current)

    return () => {
      map.remove()
      leafletMapRef.current = null
      clusterLayerRef.current = null
    }
  }, [plants, settings.default_map_latitude, settings.default_map_longitude, settings.default_map_zoom])

  useEffect(() => {
    const map = leafletMapRef.current
    const clusterLayer = clusterLayerRef.current

    if (!map || !clusterLayer) {
      return
    }

    clusterLayer.clearLayers()

    const bounds = L.latLngBounds([])

    filteredPlants.forEach((plant) => {
      const marker = L.marker([plant.latitude, plant.longitude], { icon })
      marker.bindPopup(createPopupContent(plant))
      clusterLayer.addLayer(marker)
      bounds.extend([plant.latitude, plant.longitude])
    })

    if (filteredPlants.length) {
      map.fitBounds(bounds.pad(0.15), {
        animate: true,
        maxZoom: 18,
      })
    } else {
      map.setView([settings.default_map_latitude, settings.default_map_longitude], settings.default_map_zoom)
    }
  }, [filteredPlants, settings.default_map_latitude, settings.default_map_longitude, settings.default_map_zoom])

  return (
    <div className="space-y-4">
      <div className="surface rounded-3xl p-4 sm:p-5">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-[var(--color-foreground)]">Filter by theme</p>
              <p className="mt-1 text-sm text-[var(--color-muted-foreground)]">
                Showing {visiblePlantCount.toLocaleString()} of {plants.length.toLocaleString()} mapped plants
                {selectedTag === 'all' ? '.' : ` for "${selectedTag}".`}
              </p>
            </div>
            {selectedTag !== 'all' ? (
              <button
                className="rounded-full border border-[var(--color-border)] bg-white px-4 py-2 text-sm font-semibold text-[var(--color-foreground)] transition hover:bg-[var(--color-muted)]"
                onClick={() => setSelectedTag('all')}
                type="button"
              >
                Clear filter
              </button>
            ) : null}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              aria-pressed={selectedTag === 'all'}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                selectedTag === 'all'
                  ? 'bg-[var(--color-primary)] text-[var(--color-primary-foreground)]'
                  : 'border border-[var(--color-border)] bg-white text-[var(--color-foreground)] hover:bg-[var(--color-muted)]'
              }`}
              onClick={() => setSelectedTag('all')}
              type="button"
            >
              All plants
            </button>
            {tags.map((tag) => (
              <button
                key={tag}
                aria-pressed={selectedTag === tag}
                className={`rounded-full px-4 py-2 text-sm font-semibold capitalize transition ${
                  selectedTag === tag
                    ? 'bg-[var(--color-primary)] text-[var(--color-primary-foreground)]'
                    : 'border border-[var(--color-border)] bg-white text-[var(--color-foreground)] hover:bg-[var(--color-muted)]'
                }`}
                onClick={() => setSelectedTag(tag)}
                type="button"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="map-card h-[560px]">
        <div className="h-full w-full" ref={mapRef} />
      </div>

      {visiblePlantCount === 0 ? (
        <div className="surface rounded-3xl p-4 text-sm text-[var(--color-muted-foreground)]">
          No plants are tagged with <span className="font-semibold text-[var(--color-foreground)]">{selectedTag}</span> yet.
          Try another theme or return to all plants.
        </div>
      ) : null}
    </div>
  )
}
