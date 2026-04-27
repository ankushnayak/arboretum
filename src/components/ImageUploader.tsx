'use client'

import Image from 'next/image'

type ImageUploaderProps = {
  previews: string[]
  onFilesSelected: (files: FileList | null) => void
}

export function ImageUploader({ previews, onFilesSelected }: ImageUploaderProps) {
  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-[var(--color-muted-foreground)]">
        Plant images
      </label>
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-3xl border border-dashed border-[var(--color-border)] bg-white/70 px-4 py-10 text-center">
        <span className="text-sm font-semibold text-[var(--color-foreground)]">
          Upload one or more images
        </span>
        <span className="mt-2 text-xs text-[var(--color-muted-foreground)]">
          JPG, PNG, or WebP recommended. Files upload securely to Supabase Storage.
        </span>
        <input
          accept="image/*"
          className="sr-only"
          multiple
          name="images"
          onChange={(event) => onFilesSelected(event.target.files)}
          type="file"
        />
      </label>

      {previews.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {previews.map((preview) => (
            <div
              key={preview}
              className="relative aspect-square overflow-hidden rounded-2xl border border-[var(--color-border)]"
            >
              <Image
                alt="Plant upload preview"
                className="object-cover"
                fill
                sizes="(max-width: 768px) 50vw, 20vw"
                src={preview}
              />
            </div>
          ))}
        </div>
      ) : null}
    </div>
  )
}
