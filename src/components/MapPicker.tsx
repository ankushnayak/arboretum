'use client'

import dynamic from 'next/dynamic'

const MapPickerInner = dynamic(() => import('@/components/MapPickerInner'), {
  ssr: false,
  loading: () => (
    <div className="map-card flex h-[320px] items-center justify-center text-sm text-[var(--color-muted-foreground)]">
      Loading interactive map...
    </div>
  ),
})

type MapPickerProps = {
  latitude: number
  longitude: number
  onChange: (latitude: number, longitude: number) => void
}

export function MapPicker(props: MapPickerProps) {
  return <MapPickerInner {...props} />
}
