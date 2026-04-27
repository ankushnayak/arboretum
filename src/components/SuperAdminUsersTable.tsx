'use client'

import { useState, useTransition } from 'react'

import type { UserRole } from '@/lib/types'

type UserRecord = {
  id: string
  email: string
  created_at: string
  role: UserRole
}

const joinedDateFormatter = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  timeZone: 'UTC',
})

export function SuperAdminUsersTable({
  users,
  updateManagedUserAction,
  resetManagedUserPasswordAction,
}: {
  users: UserRecord[]
  updateManagedUserAction: (formData: FormData) => Promise<{ success: boolean; message: string }>
  resetManagedUserPasswordAction: (formData: FormData) => Promise<{ success: boolean; message: string }>
}) {
  const [isPending, startTransition] = useTransition()
  const [message, setMessage] = useState<string | null>(null)

  return (
    <section className="surface rounded-[2rem] p-5 sm:p-7">
      {message ? <p className="mb-4 text-sm text-[var(--color-muted-foreground)]">{message}</p> : null}
      <div className="overflow-x-auto">
        <table className="min-w-full border-separate border-spacing-y-3 text-left text-sm">
          <thead>
            <tr className="text-xs uppercase tracking-[0.2em] text-[var(--color-muted-foreground)]">
              <th className="px-3">Email</th>
              <th className="px-3">Role</th>
              <th className="px-3">Joined</th>
              <th className="px-3">Security</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="bg-white">
                <td className="rounded-l-2xl px-3 py-4">
                  <form
                    action={(formData) => {
                      startTransition(async () => {
                        const result = await updateManagedUserAction(formData)
                        setMessage(result.message)
                      })
                    }}
                    className="grid gap-3 md:grid-cols-[1fr_auto]"
                  >
                    <input name="userId" type="hidden" value={user.id} />
                    <input name="role" type="hidden" value={user.role} />
                    <input
                      className="rounded-full border border-[var(--color-border)] bg-white px-4 py-2 font-medium outline-none"
                      defaultValue={user.email}
                      name="email"
                      required
                      type="email"
                    />
                    <button
                      className="rounded-full border border-[var(--color-border)] px-4 py-2 text-sm font-semibold"
                      disabled={isPending}
                      type="submit"
                    >
                      Save email
                    </button>
                  </form>
                </td>
                <td className="px-3 py-4">
                  <form
                    action={(formData) => {
                      startTransition(async () => {
                        const result = await updateManagedUserAction(formData)
                        setMessage(result.message)
                      })
                    }}
                    className="flex items-center gap-3"
                  >
                    <input name="userId" type="hidden" value={user.id} />
                    <input name="email" type="hidden" value={user.email} />
                    <select
                      className="rounded-full border border-[var(--color-border)] bg-white px-4 py-2"
                      defaultValue={user.role}
                      name="role"
                    >
                      <option value="admin">admin</option>
                      <option value="super_admin">super_admin</option>
                    </select>
                    <button
                      className="rounded-full bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-[var(--color-primary-foreground)]"
                      disabled={isPending}
                      type="submit"
                    >
                      {isPending ? 'Saving...' : 'Save'}
                    </button>
                  </form>
                </td>
                <td className="px-3 py-4 text-[var(--color-muted-foreground)]">
                  {joinedDateFormatter.format(new Date(user.created_at))}
                </td>
                <td className="rounded-r-2xl px-3 py-4">
                  <form
                    action={(formData) => {
                      startTransition(async () => {
                        const result = await resetManagedUserPasswordAction(formData)
                        setMessage(result.message)
                      })
                    }}
                    className="flex flex-col gap-3 md:flex-row"
                  >
                    <input name="userId" type="hidden" value={user.id} />
                    <input
                      className="rounded-full border border-[var(--color-border)] bg-white px-4 py-2 text-sm outline-none"
                      minLength={8}
                      name="password"
                      placeholder="New password"
                      required
                      type="password"
                    />
                    <button
                      className="rounded-full bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-[var(--color-primary-foreground)]"
                      disabled={isPending}
                      type="submit"
                    >
                      Reset password
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
