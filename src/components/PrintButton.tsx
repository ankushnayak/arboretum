'use client'

export function PrintButton({
  className,
  label,
}: {
  className?: string
  label?: string
}) {
  return (
    <button
      className={className}
      onClick={() => window.print()}
      type="button"
    >
      {label ?? 'Print'}
    </button>
  )
}
