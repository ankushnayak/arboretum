'use client'

import { useMemo, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { LoaderCircle, LocateFixed, Sparkles } from 'lucide-react'

import { ImageUploader } from '@/components/ImageUploader'
import { MapPicker } from '@/components/MapPicker'
import type { AppSettings, Plant } from '@/lib/types'

type PlantFormState = {
  success: boolean
  message: string
  fieldErrors?: Record<string, string[] | undefined>
}

type PlantFormProps = {
  mode: 'create' | 'edit'
  plant?: Plant
  settings: AppSettings
  submitAction: (formData: FormData) => Promise<PlantFormState>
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

export function PlantForm({
  mode,
  plant,
  settings,
  submitAction,
  suggestMetadataAction,
}: PlantFormProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [isSuggesting, startSuggestionTransition] = useTransition()
  const [status, setStatus] = useState<PlantFormState | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [localLanguage, setLocalLanguage] = useState('Kannada')
  const [name, setName] = useState(plant?.name ?? '')
  const [localName, setLocalName] = useState(plant?.local_name ?? '')
  const [scientificName, setScientificName] = useState(plant?.scientific_name ?? '')
  const [description, setDescription] = useState(plant?.description ?? '')
  const [tags, setTags] = useState(plant?.tags.join(', ') ?? '')
  const [latitude, setLatitude] = useState<number>(
    plant?.latitude ?? settings.default_map_latitude,
  )
  const [longitude, setLongitude] = useState<number>(
    plant?.longitude ?? settings.default_map_longitude,
  )
  const [imageFiles, setImageFiles] = useState<FileList | null>(null)
  const previews = useMemo(() => {
    const uploaded = imageFiles ? Array.from(imageFiles).map((file) => URL.createObjectURL(file)) : []
    return uploaded.length ? uploaded : (plant?.images ?? [])
  }, [imageFiles, plant?.images])

  const handleUseCurrentLocation = async () => {
    if (!navigator.geolocation) {
      setStatus({
        success: false,
        message: 'Geolocation is not available in this browser.',
      })
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLatitude(position.coords.latitude)
        setLongitude(position.coords.longitude)
        setStatus({
          success: true,
          message: 'Location captured successfully.',
        })
      },
      () => {
        setStatus({
          success: false,
          message: 'Location access was denied. You can still place the marker manually.',
        })
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 30000,
      },
    )
  }

  return (
    <form
      action={(formData) => {
        formData.set('latitude', String(latitude))
        formData.set('longitude', String(longitude))
        startTransition(async () => {
          const result = await submitAction(formData)
          setStatus(result)
          if (result.success) {
            router.refresh()
          }
        })
      }}
      className="surface space-y-6 rounded-[2rem] p-5 sm:p-7"
    >
      {plant ? <input name="id" type="hidden" value={plant.id} /> : null}
      {(plant?.images ?? []).map((image) => (
        <input key={image} name="existingImages" type="hidden" value={image} />
      ))}

      <div className="rounded-[1.75rem] border border-[var(--color-border)] bg-[var(--color-muted)]/55 p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
          <label className="flex-1 text-sm font-medium text-[var(--color-muted-foreground)]">
            AI plant search
            <input
              className="mt-2 w-full rounded-2xl border border-[var(--color-border)] bg-white px-4 py-3 text-[var(--color-foreground)] outline-none"
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Ex: neem tree, rain tree, ficus religiosa"
              value={searchQuery}
            />
          </label>
          <label className="w-full text-sm font-medium text-[var(--color-muted-foreground)] lg:max-w-56">
            Local language
            <input
              className="mt-2 w-full rounded-2xl border border-[var(--color-border)] bg-white px-4 py-3 text-[var(--color-foreground)] outline-none"
              onChange={(event) => setLocalLanguage(event.target.value)}
              placeholder="Kannada, Hindi, Tamil"
              value={localLanguage}
            />
          </label>
          <button
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--color-primary)] px-5 py-3 text-sm font-semibold text-[var(--color-primary-foreground)]"
            onClick={() => {
              const formData = new FormData()
              formData.set('query', searchQuery)
              formData.set('localLanguage', localLanguage)
              startSuggestionTransition(async () => {
                const result = await suggestMetadataAction(formData)
                setStatus({
                  success: result.success,
                  message: result.message,
                })
                if (result.success && result.data) {
                  setName(result.data.name)
                  setLocalName(result.data.local_name)
                  setScientificName(result.data.scientific_name)
                  setDescription(result.data.description)
                  setTags(result.data.tags.join(', '))
                }
              })
            }}
            type="button"
          >
            {isSuggesting ? <LoaderCircle className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
            Search and autofill
          </button>
        </div>
        <p className="mt-3 text-xs text-[var(--color-muted-foreground)]">
          The AI suggests common name, local name, scientific name, description, and tags.
          Review the content before saving.
        </p>
      </div>

      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-lg font-semibold text-[var(--color-foreground)]">
            {mode === 'create' ? 'Register a new plant' : `Edit ${plant?.name}`}
          </p>
          <p className="text-sm text-[var(--color-muted-foreground)]">
            Capture botanic details, exact position, imagery, and QR-ready metadata.
          </p>
        </div>
        <button
          className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-white px-4 py-2 text-sm font-semibold text-[var(--color-foreground)]"
          onClick={handleUseCurrentLocation}
          type="button"
        >
          <LocateFixed className="size-4" />
          Use Current Location
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="flex flex-col gap-2 text-sm font-medium text-[var(--color-muted-foreground)]">
          Common name
          <input
            className="rounded-2xl border border-[var(--color-border)] bg-white px-4 py-3 text-[var(--color-foreground)] outline-none"
            name="name"
            onChange={(event) => setName(event.target.value)}
            placeholder="Rain Tree"
            required
            value={name}
          />
        </label>
        <label className="flex flex-col gap-2 text-sm font-medium text-[var(--color-muted-foreground)]">
          Local name
          <input
            className="rounded-2xl border border-[var(--color-border)] bg-white px-4 py-3 text-[var(--color-foreground)] outline-none"
            name="local_name"
            onChange={(event) => setLocalName(event.target.value)}
            placeholder="Honne, Neem, Arasa mara"
            value={localName}
          />
        </label>
      </div>

      <div className="grid gap-4 md:grid-cols-1">
        <label className="flex flex-col gap-2 text-sm font-medium text-[var(--color-muted-foreground)]">
          Scientific name
          <input
            className="rounded-2xl border border-[var(--color-border)] bg-white px-4 py-3 italic text-[var(--color-foreground)] outline-none"
            name="scientific_name"
            onChange={(event) => setScientificName(event.target.value)}
            placeholder="Samanea saman"
            required
            value={scientificName}
          />
        </label>
      </div>

      <label className="flex flex-col gap-2 text-sm font-medium text-[var(--color-muted-foreground)]">
        Description
        <textarea
          className="min-h-32 rounded-3xl border border-[var(--color-border)] bg-white px-4 py-3 text-[var(--color-foreground)] outline-none"
          name="description"
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Describe the species, morphology, ecological role, and cultural relevance."
          required
          value={description}
        />
      </label>

      <label className="flex flex-col gap-2 text-sm font-medium text-[var(--color-muted-foreground)]">
        Tags
        <input
          className="rounded-2xl border border-[var(--color-border)] bg-white px-4 py-3 text-[var(--color-foreground)] outline-none"
          name="tags"
          onChange={(event) => setTags(event.target.value)}
          placeholder="native, medicinal, avenue-tree"
          value={tags}
        />
      </label>

      <ImageUploader previews={previews} onFilesSelected={setImageFiles} />

      <div className="grid gap-4 md:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <MapPicker
            latitude={latitude}
            longitude={longitude}
            onChange={(nextLatitude, nextLongitude) => {
              setLatitude(nextLatitude)
              setLongitude(nextLongitude)
            }}
          />
          <p className="text-xs text-[var(--color-muted-foreground)]">
            Tap the map or drag the marker for fine adjustment. HTTPS is required for live
            geolocation on mobile devices.
          </p>
        </div>

        <div className="surface rounded-3xl p-4">
          <p className="text-sm font-semibold text-[var(--color-foreground)]">Coordinates</p>
          <div className="mt-4 grid gap-3">
            <label className="flex flex-col gap-2 text-sm font-medium text-[var(--color-muted-foreground)]">
              Latitude
              <input
                className="rounded-2xl border border-[var(--color-border)] bg-white px-4 py-3 text-[var(--color-foreground)] outline-none"
                onChange={(event) => setLatitude(Number(event.target.value))}
                type="number"
                value={latitude}
              />
            </label>
            <label className="flex flex-col gap-2 text-sm font-medium text-[var(--color-muted-foreground)]">
              Longitude
              <input
                className="rounded-2xl border border-[var(--color-border)] bg-white px-4 py-3 text-[var(--color-foreground)] outline-none"
                onChange={(event) => setLongitude(Number(event.target.value))}
                type="number"
                value={longitude}
              />
            </label>
          </div>
        </div>
      </div>

      {status ? (
        <p
          className={status.success ? 'text-sm text-emerald-700' : 'text-sm text-[var(--color-danger)]'}
        >
          {status.message}
        </p>
      ) : null}

      <button
        className="inline-flex items-center gap-2 rounded-full bg-[var(--color-primary)] px-5 py-3 text-sm font-semibold text-[var(--color-primary-foreground)]"
        disabled={isPending}
        type="submit"
      >
        {isPending ? <LoaderCircle className="size-4 animate-spin" /> : null}
        {mode === 'create' ? 'Save plant' : 'Update plant'}
      </button>
    </form>
  )
}
