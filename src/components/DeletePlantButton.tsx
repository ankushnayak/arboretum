'use client'

import { useTransition } from 'react'
import { Trash2 } from 'lucide-react'

type FormState = {
  success: boolean
  message: string
}

export function DeletePlantButton({
  plantId,
  deletePlantAction,
}: {
  plantId: string
  deletePlantAction: (formData: FormData) => Promise<FormState>
}) {
  const [isPending, startTransition] = useTransition()

  return (
    <form
      action={(formData) => {
        startTransition(async () => {
          await deletePlantAction(formData)
        })
      }}
    >
      <input name="id" type="hidden" value={plantId} />
      <button
        className="inline-flex items-center gap-2 rounded-full border border-red-200 px-3 py-2 text-[var(--color-danger)]"
        disabled={isPending}
        type="submit"
      >
        <Trash2 className="size-4" />
        {isPending ? 'Deleting...' : 'Delete'}
      </button>
    </form>
  )
}
