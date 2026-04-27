'use client'

import { useState, useTransition } from 'react'

export function AdminAccountSecurityForm({
  updateOwnPasswordAction,
}: {
  updateOwnPasswordAction: (formData: FormData) => Promise<{ success: boolean; message: string }>
}) {
  const [isPending, startTransition] = useTransition()
  const [message, setMessage] = useState<string | null>(null)

  return (
    <section className="surface rounded-[2rem] p-5 sm:p-7">
      <div className="space-y-2">
        <h2 className="text-lg font-semibold text-[var(--color-foreground)]">Account security</h2>
        <p className="text-sm text-[var(--color-muted-foreground)]">
          Update your own password here. Use at least 8 characters for a stronger account password.
        </p>
      </div>

      <form
        action={(formData) => {
          startTransition(async () => {
            const result = await updateOwnPasswordAction(formData)
            setMessage(result.message)
          })
        }}
        className="mt-5 grid gap-4 md:grid-cols-[1fr_1fr_auto]"
      >
        <label className="flex flex-col gap-2 text-sm font-medium text-[var(--color-muted-foreground)]">
          New password
          <input
            className="rounded-2xl border border-[var(--color-border)] bg-white px-4 py-3 text-[var(--color-foreground)] outline-none"
            minLength={8}
            name="password"
            required
            type="password"
          />
        </label>
        <label className="flex flex-col gap-2 text-sm font-medium text-[var(--color-muted-foreground)]">
          Confirm password
          <input
            className="rounded-2xl border border-[var(--color-border)] bg-white px-4 py-3 text-[var(--color-foreground)] outline-none"
            minLength={8}
            name="confirmPassword"
            required
            type="password"
          />
        </label>
        <div className="flex items-end">
          <button
            className="w-full rounded-full bg-[var(--color-primary)] px-4 py-3 text-sm font-semibold text-[var(--color-primary-foreground)]"
            disabled={isPending}
            type="submit"
          >
            {isPending ? 'Saving...' : 'Update password'}
          </button>
        </div>
      </form>

      {message ? <p className="mt-4 text-sm text-[var(--color-muted-foreground)]">{message}</p> : null}
    </section>
  )
}
