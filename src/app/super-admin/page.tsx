import {
  createManagedUserAction,
  getUsersForSuperAdmin,
  resetManagedUserPasswordAction,
  updateMapSettingsAction,
  updateManagedUserAction,
} from '@/app/super-admin/actions'
import { CreateManagedUserForm } from '@/components/CreateManagedUserForm'
import { InlineNotice } from '@/components/InlineNotice'
import { MapSettingsForm } from '@/components/MapSettingsForm'
import { SuperAdminUsersTable } from '@/components/SuperAdminUsersTable'
import { requireRole } from '@/lib/auth'
import { getAppSettings } from '@/lib/queries'

export const dynamic = 'force-dynamic'

export default async function SuperAdminPage() {
  await requireRole(['super_admin'])
  const users = await getUsersForSuperAdmin()
  let settings = null
  let mapSettingsError: string | null = null

  try {
    settings = await getAppSettings()
  } catch (error) {
    mapSettingsError =
      error instanceof Error
        ? error.message
        : 'Map settings could not be loaded.'
  }

  return (
    <div className="page-shell space-y-6">
      <section className="surface rounded-[2.5rem] px-6 py-8 sm:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--color-muted-foreground)]">
          Governance and oversight
        </p>
        <h1 className="mt-3 font-serif text-4xl font-semibold text-[var(--color-foreground)] sm:text-5xl">
          Manage access and map defaults
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--color-muted-foreground)]">
          Control who can maintain the public flora directory and define the default region used
          across map-based experiences. All permissions are enforced at the database level.
        </p>
      </section>

      <CreateManagedUserForm createManagedUserAction={createManagedUserAction} />

      {settings ? (
        <MapSettingsForm
          settings={settings}
          updateMapSettingsAction={updateMapSettingsAction}
        />
      ) : (
        <InlineNotice
          title="Map Settings Unavailable"
          message={`${mapSettingsError ?? 'Map settings could not be loaded.'} Re-run the latest Supabase schema SQL to add the app_settings table, then refresh this page.`}
        />
      )}

      <SuperAdminUsersTable
        resetManagedUserPasswordAction={resetManagedUserPasswordAction}
        updateManagedUserAction={updateManagedUserAction}
        users={users}
      />
    </div>
  )
}
