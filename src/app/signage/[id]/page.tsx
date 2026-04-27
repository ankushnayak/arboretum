import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Leaf } from 'lucide-react'
import QRCode from 'qrcode'

import { PrintButton } from '@/components/PrintButton'
import { SignageAutoPrint } from '@/components/SignageAutoPrint'
import { getPlantById } from '@/lib/queries'

export const dynamic = 'force-dynamic'

export default async function SignagePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ print?: string }>
}) {
  const [{ id }, { print }] = await Promise.all([params, searchParams])
  const plant = await getPlantById(id)

  if (!plant) {
    notFound()
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://your-domain.example'
  const plantUrl = `${siteUrl.replace(/\/$/, '')}/tree/${plant.id}`
  const qrUrl = await QRCode.toDataURL(plantUrl, {
    width: 720,
    margin: 2,
    color: {
      dark: '#16301d',
      light: '#fffdf8',
    },
  })

  const shouldPrint = print === '1'

  return (
    <div className="signage-print-root min-h-screen bg-[#ece9de] px-4 py-6 print:min-h-0 print:bg-white print:p-0">
      <SignageAutoPrint enabled={shouldPrint} />

      <div className="signage-toolbar mx-auto mb-4 flex max-w-[210mm] items-center justify-between print:hidden">
        <Link
          className="rounded-full border border-[var(--color-border)] bg-white px-4 py-2 text-sm font-semibold text-[var(--color-foreground)]"
          href="/admin"
        >
          Back to admin
        </Link>
        <PrintButton
          className="rounded-full bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-[var(--color-primary-foreground)]"
          label="Print or Save as PDF"
        />
      </div>

      <article className="signage-sheet mx-auto flex min-h-[273mm] w-full max-w-[186mm] flex-col overflow-hidden rounded-[18px] border border-[rgba(23,33,24,0.15)] bg-[#fbfaf5] shadow-[0_20px_45px_rgba(0,0,0,0.08)] print:min-h-0 print:max-w-none print:rounded-none print:border-0 print:shadow-none">
        <header className="flex flex-col items-center gap-8 bg-[linear-gradient(135deg,#dfecc9,#b9d79c)] px-16 py-14 text-center text-[var(--color-foreground)]">
          <div className="flex size-24 items-center justify-center rounded-[28px] border border-[rgba(23,33,24,0.15)] bg-white/70 text-[var(--color-primary)]">
            <Leaf className="size-12" />
          </div>
          <div className="space-y-2">
            <h1 className="font-serif text-[30px] leading-tight">arboretum</h1>
            <p className="text-xs uppercase tracking-[0.08em] text-[var(--color-primary)]">
              Open source plant collection explorer
            </p>
          </div>
        </header>

        <section className="flex flex-1 flex-col px-16 py-12">
          <div className="mb-10 text-center">
            <h2 className="font-serif text-[70px] font-semibold leading-tight text-[var(--color-foreground)]">
              {plant.name}
            </h2>
            {plant.local_name ? (
              <p className="mt-4 text-[40px] font-semibold text-[var(--color-primary)]">
                {plant.local_name}
              </p>
            ) : null}
            <p className="mt-4 text-[60px] italic text-[var(--color-muted-foreground)]">
              {plant.scientific_name}
            </p>
          </div>

          <div className="grid flex-1 place-items-center rounded-[18px] border border-[rgba(23,33,24,0.15)] bg-white px-8 py-10">
            <div className="grid justify-items-center gap-6">
              <img
                alt={`QR code for ${plant.name}`}
                className="h-[62mm] w-[62mm] rounded-[12px] border border-[rgba(23,33,24,0.15)] bg-white p-4"
                src={qrUrl}
              />
              <p className="max-w-[120mm] text-center text-[22px] font-bold leading-[1.3] text-[var(--color-foreground)]">
                Scan the QR code to learn more in arboretum
              </p>
              <p className="max-w-[120mm] text-center text-[14px] leading-[1.6] text-[var(--color-muted-foreground)]">
                Discover the plant&apos;s identity, notes, and location on the public plant map.
              </p>
            </div>
          </div>

        </section>
      </article>
    </div>
  )
}
