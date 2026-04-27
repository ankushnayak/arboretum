'use client'

import { useEffect, useState } from 'react'

import { formatDistance, haversineDistanceInMeters } from '@/lib/utils'

export function DistanceFromUser({
  latitude,
  longitude,
}: {
  latitude: number
  longitude: number
}) {
  const [distance, setDistance] = useState<number | null>(null)

  useEffect(() => {
    if (!navigator.geolocation) {
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const nextDistance = haversineDistanceInMeters(
          position.coords.latitude,
          position.coords.longitude,
          latitude,
          longitude,
        )
        setDistance(nextDistance)
      },
      () => {
        setDistance(null)
      },
      {
        enableHighAccuracy: true,
        timeout: 6000,
        maximumAge: 60000,
      },
    )
  }, [latitude, longitude])

  if (distance === null) {
    return null
  }

  return (
    <p className="rounded-full bg-[var(--color-muted)] px-4 py-2 text-sm font-semibold text-[var(--color-foreground)]">
      You are {formatDistance(distance)} away
    </p>
  )
}
