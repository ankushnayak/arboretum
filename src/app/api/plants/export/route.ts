import { NextResponse } from 'next/server'

import { requireRole } from '@/lib/auth'
import { getPlants } from '@/lib/queries'

export async function GET() {
  await requireRole(['admin', 'super_admin'])
  const plants = await getPlants()

  const rows = [
    ['id', 'name', 'local_name', 'scientific_name', 'description', 'latitude', 'longitude', 'tags', 'visit_count'],
    ...plants.map((plant) => [
      plant.id,
      plant.name,
      plant.local_name,
      plant.scientific_name,
      plant.description.replaceAll('\n', ' '),
      String(plant.latitude),
      String(plant.longitude),
      plant.tags.join('|'),
      String(plant.visit_count),
    ]),
  ]

  const csv = rows
    .map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(','))
    .join('\n')

  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': 'attachment; filename="plants.csv"',
    },
  })
}
