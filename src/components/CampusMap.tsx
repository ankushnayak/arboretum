'use client'

import dynamic from 'next/dynamic'

import type { AppSettings, Plant } from '@/lib/types'

const CampusMapInner = dynamic(() => import('@/components/CampusMapInner'), {
  ssr: false,
  loading: () => (
    <div className="map-card flex h-[560px] items-center justify-center text-sm text-[var(--color-muted-foreground)]">
      Loading campus map...
    </div>
  ),
})

export function CampusMap({
  plants,
  settings,
}: {
  plants: Plant[]
  settings: AppSettings
}) {
  return <CampusMapInner plants={plants} settings={settings} />
}
