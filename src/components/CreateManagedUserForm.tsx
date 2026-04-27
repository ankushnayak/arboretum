'use client'

import { useState, useTransition } from 'react'

import type { UserRole } from '@/lib/types'

export function CreateManagedUserForm({
  createManagedUserAction,
}: {
  createManagedUserAction: (formData: FormData) => Promise<{ success: boolean; message: string }>
}) {
  const [isPending, startTransition] = useTransition()
  const [message, setMessage] = useState<string | null>(null)
  const [role, setRole] = useState<UserRole>('admin')

  return (
    <section className="surface rounded-[2rem] p-5 sm:p-7">
      <div className="space-y-2">
        <h2 className="text-lg font-semibold text-[var(--color-foreground)]">Create admin account</h2>
        <p className="text-sm text-[var(--color-muted-foreground)]">
          Create a new staff account directly from the governance console and assign the initial role.
        </p>
      </div>

      <form
        action={(formData) => {
          startTransition(async () => {
            const result = await createManagedUserAction(formData)
            setMessage(result.message)
          })
        }}
        className="mt-5 grid gap-4 md:grid-cols-[1.2fr_1fr_220px_auto]"
      >
        <label className="flex flex-col gap-2 text-sm font-medium text-[var(--color-muted-foreground)]">
          Email
          <input
            className="rounded-2xl border border-[var(--color-border)] bg-white px-4 py-3 text-[var(--color-foreground)] outline-none"
            name="email"
            required
            type="email"
          />
        </label>
        <label className="flex flex-col gap-2 text-sm font-medium text-[var(--color-muted-foreground)]">
          Temporary password
          <input
            className="rounded-2xl border border-[var(--color-border)] bg-white px-4 py-3 text-[var(--color-foreground)] outline-none"
            minLength={8}
            name="password"
            required
            type="password"
          />
        </label>
        <label className="flex flex-col gap-2 text-sm font-medium text-[var(--color-muted-foreground)]">
          Role
          <select
            className="rounded-2xl border border-[var(--color-border)] bg-white px-4 py-3 text-[var(--color-foreground)] outline-none"
            name="role"
            onChange={(event) => setRole(event.target.value as UserRole)}
            value={role}
          >
            <option value="admin">admin</option>
            <option value="super_admin">super_admin</option>
          </select>
        </label>
        <div className="flex items-end">
          <button
            className="w-full rounded-full bg-[var(--color-primary)] px-4 py-3 text-sm font-semibold text-[var(--color-primary-foreground)]"
            disabled={isPending}
            type="submit"
          >
            {isPending ? 'Creating...' : 'Create account'}
          </button>
        </div>
      </form>

      {message ? <p className="mt-4 text-sm text-[var(--color-muted-foreground)]">{message}</p> : null}
    </section>
  )
}
