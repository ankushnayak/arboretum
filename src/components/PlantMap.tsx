'use client'

import dynamic from 'next/dynamic'

const PlantMapInner = dynamic(() => import('@/components/PlantMapInner'), {
  ssr: false,
  loading: () => (
    <div className="map-card flex h-[280px] items-center justify-center text-sm text-[var(--color-muted-foreground)]">
      Loading map...
    </div>
  ),
})

export function PlantMap(props: { latitude: number; longitude: number; name: string }) {
  return <PlantMapInner {...props} />
}
