'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import QRCode from 'qrcode'

type QRCodeGeneratorProps = {
  plantId: string
  name: string
  localName: string
  scientificName: string
}

export function QRCodeGenerator({
  plantId,
  name,
  localName,
  scientificName,
}: QRCodeGeneratorProps) {
  const [url, setUrl] = useState<string>('')
  useEffect(() => {
    const origin =
      typeof window !== 'undefined'
        ? window.location.origin
        : 'https://your-domain.example'
    const value = `${origin}/tree/${plantId}`

    QRCode.toDataURL(value, {
      width: 240,
      margin: 2,
      color: {
        dark: '#16301d',
        light: '#f9f7ef',
      },
    }).then(setUrl)
  }, [plantId])

  return (
    <div className="surface rounded-3xl p-4">
      <p className="text-sm font-semibold text-[var(--color-foreground)]">Plant QR and Signage</p>
      <p className="mt-1 text-xs text-[var(--color-muted-foreground)]">
        Generate a QR code and a print-ready plant sign for public display.
      </p>
      {url ? (
        <div className="mt-4 flex flex-col items-start gap-4">
          <div className="grid w-full gap-4">
            <div className="flex flex-col items-start gap-4 lg:flex-row lg:items-start">
              <img
                alt="QR code preview"
                className="rounded-2xl border border-[var(--color-border)] bg-white p-3"
                height={240}
                src={url}
                width={240}
              />
              <div className="surface w-full rounded-3xl border border-[var(--color-border)] bg-white/75 p-5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--color-muted-foreground)]">
                  Print Signage Preview
                </p>
                <div className="mt-3 rounded-[1.75rem] border border-[var(--color-border)] bg-[linear-gradient(180deg,#f8f7f2_0%,#ffffff_100%)] p-5">
                  <p className="text-center text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-primary)]">
                    arboretum
                  </p>
                  <p className="mt-4 text-center font-serif text-3xl font-semibold text-[var(--color-foreground)]">
                    {name}
                  </p>
                  {localName ? (
                    <p className="mt-2 text-center text-lg font-semibold text-[var(--color-primary)]">
                      {localName}
                    </p>
                  ) : null}
                  <p className="mt-2 text-center text-xl italic text-[var(--color-muted-foreground)]">
                    {scientificName}
                  </p>
                  <div className="mt-5 flex flex-col items-center gap-3">
                    <img
                      alt="Signage QR code preview"
                      className="rounded-2xl border border-[var(--color-border)] bg-white p-2"
                      height={160}
                      src={url}
                      width={160}
                    />
                    <p className="max-w-xs text-center text-sm font-semibold leading-6 text-[var(--color-foreground)]">
                      Scan to learn more in arboretum
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                className="rounded-full bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold !text-white"
                download={`plant-${plantId}-qr.png`}
                href={url}
              >
                Download QR PNG
              </a>
              <Link
                className="rounded-full border border-[var(--color-border)] bg-white px-4 py-2 text-sm font-semibold text-[var(--color-foreground)]"
                href={`/signage/${plantId}?print=1`}
                rel="noreferrer"
                target="_blank"
              >
                Print Signage
              </Link>
              <Link
                className="rounded-full border border-[var(--color-border)] bg-white px-4 py-2 text-sm font-semibold text-[var(--color-foreground)]"
                href={`/signage/${plantId}`}
                rel="noreferrer"
                target="_blank"
              >
                Open Signage Page
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-4 rounded-2xl border border-dashed border-[var(--color-border)] p-8 text-sm text-[var(--color-muted-foreground)]">
          Generating QR and signage preview...
        </div>
      )}
    </div>
  )
}
