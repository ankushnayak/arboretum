import { redirect } from 'next/navigation'
import { cache } from 'react'

import { createClient } from '@/lib/supabase/server'
import type { UserRole } from '@/lib/types'

export const getSessionUser = cache(async () => {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  return user
})

export const getCurrentUserRole = cache(async (): Promise<UserRole | null> => {
  const user = await getSessionUser()

  if (!user) {
    return null
  }

  const supabase = await createClient()
  const { data } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle()

  return (data?.role as UserRole | undefined) ?? null
})

export async function requireRole(roles: UserRole[]) {
  const user = await getSessionUser()

  if (!user) {
    redirect('/login')
  }

  const role = await getCurrentUserRole()

  if (!role || !roles.includes(role)) {
    redirect(role === 'admin' ? '/admin' : '/login')
  }

  return { user, role }
}
