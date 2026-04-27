'use client'

import { useEffect } from 'react'

export function VisitTracker({ plantId }: { plantId: string }) {
  useEffect(() => {
    fetch(`/api/plants/${plantId}/visit`, {
      method: 'POST',
      keepalive: true,
    }).catch(() => null)
  }, [plantId])

  return null
}
