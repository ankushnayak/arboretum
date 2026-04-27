export type Plant = {
  id: string
  name: string
  local_name: string
  scientific_name: string
  description: string
  latitude: number
  longitude: number
  images: string[]
  tags: string[]
  visit_count: number
  created_at: string
  updated_at: string | null
}

export type UserRole = 'admin' | 'super_admin'

export type Profile = {
  id: string
  role: UserRole
  created_at: string
}

export type AppSettings = {
  id: string
  default_map_latitude: number
  default_map_longitude: number
  default_map_zoom: number
  created_at: string
  updated_at: string
}

export type PublicDashboardStats = {
  totalPlants: number
  totalScans: number
  totalTags: number
  plantsWithImages: number
  plantsWithLocalNames: number
  averageScansPerPlant: number
  milestoneScans: number
  milestonePlants: number
  milestoneImages: number
  plantOfWeek: {
    id: string
    name: string
    local_name: string
    scientific_name: string
    description: string
    visit_count: number
    tags: string[]
  } | null
  featuredPlant: {
    id: string
    name: string
    local_name: string
    scientific_name: string
    description: string
    visit_count: number
    tags: string[]
  } | null
  biodiversitySnapshot: Array<{
    label: string
    value: number
    description: string
  }>
  topPlants: Array<{
    id: string
    name: string
    local_name: string
    scientific_name: string
    visit_count: number
  }>
  topTags: Array<{
    tag: string
    count: number
  }>
  latestPlants: Array<{
    id: string
    name: string
    local_name: string
    scientific_name: string
    created_at: string
  }>
}
