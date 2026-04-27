'use server'

import { revalidatePath } from 'next/cache'

import { requireRole } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'

export async function updateOwnPasswordAction(formData: FormData) {
  await requireRole(['admin', 'super_admin'])

  const password = String(formData.get('password') ?? '')
  const confirmPassword = String(formData.get('confirmPassword') ?? '')

  if (password.length < 8) {
    return {
      success: false,
      message: 'Password must be at least 8 characters long.',
    }
  }

  if (password !== confirmPassword) {
    return {
      success: false,
      message: 'Password confirmation does not match.',
    }
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.updateUser({
    password,
  })

  if (error) {
    return {
      success: false,
      message: error.message,
    }
  }

  revalidatePath('/admin')

  return {
    success: true,
    message: 'Your password has been updated.',
  }
}
