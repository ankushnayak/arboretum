'use client'

import { useEffect } from 'react'

export function SignageAutoPrint({ enabled }: { enabled: boolean }) {
  useEffect(() => {
    if (!enabled) {
      return
    }

    const timeout = window.setTimeout(() => {
      window.focus()
      window.print()
    }, 500)

    return () => window.clearTimeout(timeout)
  }, [enabled])

  return null
}
