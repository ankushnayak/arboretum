'use server'

import { revalidatePath } from 'next/cache'

import { requireRole } from '@/lib/auth'
import { getSupabaseAdmin } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import type { UserRole } from '@/lib/types'

function isValidRole(role: string): role is UserRole {
  return ['admin', 'super_admin'].includes(role)
}

function validatePassword(password: string) {
  return password.length >= 8
}

export async function updateManagedUserAction(formData: FormData) {
  await requireRole(['super_admin'])
  const userId = String(formData.get('userId') ?? '')
  const role = String(formData.get('role') ?? '')
  const email = String(formData.get('email') ?? '').trim().toLowerCase()

  if (!isValidRole(role)) {
    return {
      success: false,
      message: 'Invalid role selected.',
    }
  }

  if (!email) {
    return {
      success: false,
      message: 'Email is required.',
    }
  }

  const admin = getSupabaseAdmin()
  const adminProfiles = admin.from('profiles') as unknown as {
    update: (values: { role: UserRole }) => {
      eq: (column: 'id', value: string) => Promise<{ error: { message: string } | null }>
    }
  }
  const [userUpdateResult, profileUpdateResult] = await Promise.all([
    admin.auth.admin.updateUserById(userId, { email }),
    adminProfiles.update({ role }).eq('id', userId),
  ])

  if (userUpdateResult.error) {
    return {
      success: false,
      message: userUpdateResult.error.message,
    }
  }

  if (profileUpdateResult.error) {
    return {
      success: false,
      message: profileUpdateResult.error.message,
    }
  }

  revalidatePath('/super-admin')
  revalidatePath('/admin')

  return {
    success: true,
    message: 'Account details updated.',
  }
}

export async function createManagedUserAction(formData: FormData) {
  await requireRole(['super_admin'])

  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  const password = String(formData.get('password') ?? '')
  const role = String(formData.get('role') ?? '')

  if (!email) {
    return { success: false, message: 'Email is required.' }
  }

  if (!validatePassword(password)) {
    return {
      success: false,
      message: 'Password must be at least 8 characters long.',
    }
  }

  if (!isValidRole(role)) {
    return { success: false, message: 'Invalid role selected.' }
  }

  const admin = getSupabaseAdmin()
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  })

  if (error || !data.user) {
    return {
      success: false,
      message: error?.message ?? 'Unable to create account.',
    }
  }

  const adminProfiles = admin.from('profiles') as unknown as {
    update: (values: { role: UserRole }) => {
      eq: (column: 'id', value: string) => Promise<{ error: { message: string } | null }>
    }
  }
  const { error: profileError } = await adminProfiles.update({ role }).eq('id', data.user.id)

  if (profileError) {
    return {
      success: false,
      message: profileError.message,
    }
  }

  revalidatePath('/super-admin')

  return {
    success: true,
    message: 'Account created successfully.',
  }
}

export async function resetManagedUserPasswordAction(formData: FormData) {
  await requireRole(['super_admin'])

  const userId = String(formData.get('userId') ?? '')
  const password = String(formData.get('password') ?? '')

  if (!validatePassword(password)) {
    return {
      success: false,
      message: 'Password must be at least 8 characters long.',
    }
  }

  const admin = getSupabaseAdmin()
  const { error } = await admin.auth.admin.updateUserById(userId, {
    password,
  })

  if (error) {
    return {
      success: false,
      message: error.message,
    }
  }

  return {
    success: true,
    message: 'Password reset successfully.',
  }
}

export async function getUsersForSuperAdmin() {
  await requireRole(['super_admin'])
  const admin = getSupabaseAdmin()
  const [{ data: usersData, error: usersError }, { data: profiles, error: profilesError }] =
    await Promise.all([
      admin.auth.admin.listUsers(),
      admin.from('profiles').select('id, role, created_at').order('created_at', { ascending: true }),
    ])

  if (usersError) {
    throw new Error(usersError.message)
  }

  if (profilesError) {
    throw new Error(profilesError.message)
  }

  const typedProfiles = (profiles ?? []) as Array<{
    id: string
    role: UserRole
    created_at: string
  }>
  const profileMap = new Map(typedProfiles.map((profile) => [profile.id, profile]))

  return (usersData.users ?? []).map((user) => ({
    id: user.id,
    email: user.email ?? 'Unknown',
    created_at: profileMap.get(user.id)?.created_at ?? user.created_at,
    role: (profileMap.get(user.id)?.role ?? 'admin') as UserRole,
  }))
}

export async function updateMapSettingsAction(formData: FormData) {
  await requireRole(['super_admin'])

  const defaultMapLatitude = Number(formData.get('default_map_latitude'))
  const defaultMapLongitude = Number(formData.get('default_map_longitude'))
  const defaultMapZoom = Number(formData.get('default_map_zoom'))

  if (
    Number.isNaN(defaultMapLatitude) ||
    Number.isNaN(defaultMapLongitude) ||
    Number.isNaN(defaultMapZoom)
  ) {
    return {
      success: false,
      message: 'Please enter valid numeric map defaults.',
    }
  }

  const supabase = await createClient()
  const { error } = await supabase.from('app_settings').upsert({
    id: 'default',
    default_map_latitude: defaultMapLatitude,
    default_map_longitude: defaultMapLongitude,
    default_map_zoom: defaultMapZoom,
    updated_at: new Date().toISOString(),
  })

  if (error) {
    return {
      success: false,
      message: error.message,
    }
  }

  revalidatePath('/super-admin')
  revalidatePath('/admin')
  revalidatePath('/map')

  return {
    success: true,
    message: 'Default map region updated.',
  }
}
