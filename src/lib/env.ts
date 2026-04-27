function getFirstDefined(names: string[]) {
  for (const name of names) {
    const value = process.env[name]
    if (value) {
      return value
    }
  }

  return null
}

export function getSupabasePublicEnv() {
  const url = getFirstDefined([
    'NEXT_PUBLIC_SUPABASE_URL',
    'SUPABASE_URL',
    'NEXT_PUBLIC_SUPABASE_PROJECT_URL',
  ])
  const anonKey = getFirstDefined([
    'NEXT_PUBLIC_SUPABASE_ANON_KEY',
    'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY',
    'SUPABASE_ANON_KEY',
    'SUPABASE_PUBLISHABLE_KEY',
  ])

  if (!url || !anonKey) {
    throw new Error(
      'Supabase environment variables are missing. Set a project URL and a public/publishable key in your deployment.',
    )
  }

  return { url, anonKey }
}

export function hasSupabasePublicEnv() {
  try {
    return Boolean(getSupabasePublicEnv())
  } catch {
    return false
  }
}

export function getSupabaseServiceRoleKey() {
  const serviceRoleKey = getFirstDefined([
    'SUPABASE_SERVICE_ROLE_KEY',
    'SUPABASE_SECRET_KEY',
    'SUPABASE_SERVICE_KEY',
  ])

  if (!serviceRoleKey) {
    throw new Error(
      'Supabase service role key is missing. Set SUPABASE_SERVICE_ROLE_KEY or your connector-provided secret key variable in the deployment.',
    )
  }

  return serviceRoleKey
}
