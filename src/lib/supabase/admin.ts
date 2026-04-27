import 'server-only'

import { createClient } from '@supabase/supabase-js'

import { getSupabasePublicEnv, getSupabaseServiceRoleKey } from '@/lib/env'

let adminClient: ReturnType<typeof createClient> | null = null

export function getSupabaseAdmin() {
  const { url } = getSupabasePublicEnv()
  const serviceRoleKey = getSupabaseServiceRoleKey()

  if (!adminClient) {
    adminClient = createClient(
      url,
      serviceRoleKey,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      },
    )
  }

  return adminClient
}
