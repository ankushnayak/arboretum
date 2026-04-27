'use client'

import { useState, useTransition } from 'react'

import { loginAction } from '@/app/login/actions'

export function LoginForm({ next }: { next: string }) {
  const [status, setStatus] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  return (
    <form
      action={(formData) => {
        startTransition(async () => {
          const result = await loginAction(formData)
          if (result?.message) {
            setStatus(result.message)
          }
        })
      }}
      className="surface mx-auto max-w-md space-y-5 rounded-[2rem] p-6 sm:p-8"
    >
      <input name="next" type="hidden" value={next} />
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--color-muted-foreground)]">
          Staff access
        </p>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-[var(--color-foreground)]">
          Sign in to manage plant records
        </h1>
        <p className="mt-2 text-sm leading-6 text-[var(--color-muted-foreground)]">
          Authorized staff can update plant information, upload photographs, generate QR links,
          and maintain the public-facing flora directory.
        </p>
      </div>

      <label className="flex flex-col gap-2 text-sm font-medium text-[var(--color-muted-foreground)]">
        Email address
        <input
          autoComplete="email"
          className="rounded-2xl border border-[var(--color-border)] bg-white px-4 py-3 text-[var(--color-foreground)] outline-none"
          name="email"
          placeholder="staff@example.org"
          required
          type="email"
        />
      </label>

      <label className="flex flex-col gap-2 text-sm font-medium text-[var(--color-muted-foreground)]">
        Password
        <input
          autoComplete="current-password"
          className="rounded-2xl border border-[var(--color-border)] bg-white px-4 py-3 text-[var(--color-foreground)] outline-none"
          name="password"
          placeholder="Enter your password"
          required
          type="password"
        />
      </label>

      {status ? <p className="text-sm text-[var(--color-danger)]">{status}</p> : null}

      <button
        className="w-full rounded-full bg-[var(--color-primary)] px-4 py-3 text-sm font-semibold text-[var(--color-primary-foreground)]"
        disabled={isPending}
        type="submit"
      >
        {isPending ? 'Signing in...' : 'Continue'}
      </button>
    </form>
  )
}
