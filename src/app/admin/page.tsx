import Link from 'next/link'
import { BarChart3, LogOut } from 'lucide-react'

import {
  createPlantAction,
  deletePlantAction,
  suggestPlantMetadataAction,
  updatePlantOfWeekAction,
  updatePlantAction,
} from '@/app/admin/actions'
import { updateOwnPasswordAction } from '@/app/admin/account-actions'
import { AdminAccountSecurityForm } from '@/components/AdminAccountSecurityForm'
import { AdminTable } from '@/components/AdminTable'
import { ConfigErrorCard } from '@/components/ConfigErrorCard'
import { PlantOfWeekForm } from '@/components/PlantOfWeekForm'
import { PlantForm } from '@/components/PlantForm'
import { requireRole } from '@/lib/auth'
import { getAppSettings, getPlantOfWeek, getPlants } from '@/lib/queries'

export const dynamic = 'force-dynamic'

export default async function AdminPage() {
  const { role, user } = await requireRole(['admin', 'super_admin'])

  try {
    const plants = await getPlants()
    const settings = await getAppSettings()
    const plantOfWeek = await getPlantOfWeek()
    const totalScans = plants.reduce((sum, plant) => sum + plant.visit_count, 0)

    return (
      <div className="page-shell space-y-6">
        <section className="surface rounded-[2.5rem] px-6 py-8 sm:px-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--color-muted-foreground)]">
                Plant records administration
              </p>
              <h1 className="font-serif text-4xl font-semibold text-[var(--color-foreground)] sm:text-5xl">
                Maintain the campus flora directory.
              </h1>
              <p className="max-w-2xl text-sm leading-6 text-[var(--color-muted-foreground)]">
                Signed in as {user.email}. Update plant details, maintain geotagged records,
                publish QR-linked pages, and monitor how the public is using the flora explorer.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <div className="surface rounded-3xl px-4 py-3">
                <p className="text-xs uppercase tracking-[0.16em] text-[var(--color-muted-foreground)]">
                  Total plants
                </p>
                <p className="mt-1 text-2xl font-semibold">{plants.length}</p>
              </div>
              <div className="surface rounded-3xl px-4 py-3">
                <p className="text-xs uppercase tracking-[0.16em] text-[var(--color-muted-foreground)]">
                  Total scans
                </p>
                <p className="mt-1 text-2xl font-semibold">{totalScans.toLocaleString()}</p>
              </div>
              {role === 'super_admin' ? (
                <Link
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--color-primary)] px-4 py-3 text-sm font-semibold text-[var(--color-primary-foreground)]"
                  href="/super-admin"
                >
                  <BarChart3 className="size-4" />
                  Governance panel
                </Link>
              ) : null}
              <form action="/auth/logout" method="post">
                <button
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-white px-4 py-3 text-sm font-semibold"
                  type="submit"
                >
                  <LogOut className="size-4" />
                  Sign out
                </button>
              </form>
            </div>
          </div>
        </section>

        <PlantForm
          mode="create"
          settings={settings}
          submitAction={createPlantAction}
          suggestMetadataAction={suggestPlantMetadataAction}
        />

        <AdminAccountSecurityForm updateOwnPasswordAction={updateOwnPasswordAction} />

        <PlantOfWeekForm
          currentPlantId={plantOfWeek?.id ?? null}
          plants={plants}
          updatePlantOfWeekAction={updatePlantOfWeekAction}
        />

        <AdminTable
          deletePlantAction={deletePlantAction}
          plants={plants}
          role={role}
          settings={settings}
          suggestMetadataAction={suggestPlantMetadataAction}
          updatePlantAction={updatePlantAction}
        />
      </div>
    )
  } catch (error) {
    return (
      <ConfigErrorCard
        title="Admin dashboard is unavailable"
        message={
          error instanceof Error
            ? error.message
            : 'The admin dashboard could not load because the server could not read plant data.'
        }
      />
    )
  }
}
