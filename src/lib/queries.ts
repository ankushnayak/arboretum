import { cache } from 'react'

import { createClient } from '@/lib/supabase/server'
import type { AppSettings, Plant, PublicDashboardStats } from '@/lib/types'

const fallbackAppSettings: AppSettings = {
  id: 'default',
  default_map_latitude: 12.9716,
  default_map_longitude: 77.5946,
  default_map_zoom: 14,
  created_at: new Date(0).toISOString(),
  updated_at: new Date(0).toISOString(),
}

function normalizePlant(plant: Plant): Plant {
  return {
    ...plant,
    name: plant.name ?? '',
    local_name: plant.local_name ?? '',
    scientific_name: plant.scientific_name ?? '',
    description: plant.description ?? '',
    images: Array.isArray(plant.images) ? plant.images.filter(Boolean) : [],
    tags: Array.isArray(plant.tags) ? plant.tags.filter(Boolean) : [],
    visit_count: Number.isFinite(plant.visit_count) ? plant.visit_count : 0,
  }
}

export const getPlants = cache(async () => {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('plants')
    .select('*')
    .order('visit_count', { ascending: false })
    .order('name', { ascending: true })

  if (error) {
    throw new Error(error.message)
  }

  return ((data ?? []) as Plant[]).map(normalizePlant)
})

export async function getPlantById(id: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('plants')
    .select('*')
    .eq('id', id)
    .maybeSingle()

  if (error) {
    throw new Error(error.message)
  }

  return data ? normalizePlant(data as Plant) : null
}

export const getAppSettings = cache(async () => {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('app_settings')
    .select('*')
    .eq('id', 'default')
    .maybeSingle()

  if (error) {
    if (
      error.message.includes('relation "public.app_settings" does not exist') ||
      error.message.includes("Could not find the table 'app_settings'") ||
      error.message.includes('app_settings')
    ) {
      return fallbackAppSettings
    }

    throw new Error(error.message)
  }

  return (data as AppSettings | null) ?? fallbackAppSettings
})

export const getPlantOfWeek = cache(async () => {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('public_highlights')
    .select('plant_id, plants(*)')
    .eq('id', 'plant_of_week')
    .maybeSingle()

  if (error) {
    if (
      error.message.includes('relation "public.public_highlights" does not exist') ||
      error.message.includes("Could not find the table 'public_highlights'") ||
      error.message.includes('public_highlights')
    ) {
      return null
    }

    throw new Error(error.message)
  }

  const rawPlant = data?.plants

  if (!rawPlant || Array.isArray(rawPlant)) {
    return null
  }

  return normalizePlant(rawPlant as Plant)
})

export const getPublicDashboardStats = cache(async (): Promise<PublicDashboardStats> => {
  const plants = await getPlants()
  const plantOfWeekRecord = await getPlantOfWeek()

  const totalPlants = plants.length
  const totalScans = plants.reduce((sum, plant) => sum + plant.visit_count, 0)
  const plantsWithImages = plants.filter((plant) => plant.images.length > 0).length
  const plantsWithLocalNames = plants.filter((plant) => plant.local_name.trim().length > 0).length

  const tagCounts = new Map<string, number>()
  plants.forEach((plant) => {
    plant.tags.forEach((tag) => {
      tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1)
    })
  })

  const topTags = Array.from(tagCounts.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((left, right) => right.count - left.count || left.tag.localeCompare(right.tag))
    .slice(0, 8)

  const topPlants = [...plants]
    .sort((left, right) => right.visit_count - left.visit_count || left.name.localeCompare(right.name))
    .slice(0, 5)
    .map((plant) => ({
      id: plant.id,
      name: plant.name,
      local_name: plant.local_name,
      scientific_name: plant.scientific_name,
      visit_count: plant.visit_count,
    }))

  const latestPlants = [...plants]
    .sort(
      (left, right) =>
        new Date(right.created_at).getTime() - new Date(left.created_at).getTime(),
    )
    .slice(0, 5)
    .map((plant) => ({
      id: plant.id,
      name: plant.name,
      local_name: plant.local_name,
      scientific_name: plant.scientific_name,
      created_at: plant.created_at,
    }))

  const featuredPlantSource =
    [...plants]
      .filter((plant) => plant.images.length > 0 && plant.description.trim().length > 0)
      .sort((left, right) => right.visit_count - left.visit_count || left.name.localeCompare(right.name))[0] ??
    [...plants]
      .sort((left, right) => right.visit_count - left.visit_count || left.name.localeCompare(right.name))[0] ??
    null

  const featuredPlant = featuredPlantSource
    ? {
        id: featuredPlantSource.id,
        name: featuredPlantSource.name,
        local_name: featuredPlantSource.local_name,
        scientific_name: featuredPlantSource.scientific_name,
        description: featuredPlantSource.description,
        visit_count: featuredPlantSource.visit_count,
        tags: featuredPlantSource.tags,
      }
    : null

  const milestoneScans = Math.floor(totalScans / 100) * 100
  const milestonePlants = Math.floor(totalPlants / 10) * 10
  const milestoneImages = Math.floor(plantsWithImages / 10) * 10

  const biodiversitySnapshot = [
    {
      label: 'Documented with local names',
      value: plantsWithLocalNames,
      description: 'Plants connected to local language and everyday cultural memory.',
    },
    {
      label: 'Photographed for public learning',
      value: plantsWithImages,
      description: 'Species already supported with visual references for easier identification.',
    },
    {
      label: 'Tagged for discovery themes',
      value: tagCounts.size,
      description: 'Categories that help visitors explore medicinal, native, avenue, and other plant stories.',
    },
  ]

  return {
    totalPlants,
    totalScans,
    totalTags: tagCounts.size,
    plantsWithImages,
    plantsWithLocalNames,
    averageScansPerPlant: totalPlants ? totalScans / totalPlants : 0,
    milestoneScans,
    milestonePlants,
    milestoneImages,
    plantOfWeek: plantOfWeekRecord
      ? {
          id: plantOfWeekRecord.id,
          name: plantOfWeekRecord.name,
          local_name: plantOfWeekRecord.local_name,
          scientific_name: plantOfWeekRecord.scientific_name,
          description: plantOfWeekRecord.description,
          visit_count: plantOfWeekRecord.visit_count,
          tags: plantOfWeekRecord.tags,
        }
      : null,
    featuredPlant,
    biodiversitySnapshot,
    topPlants,
    topTags,
    latestPlants,
  }
})
