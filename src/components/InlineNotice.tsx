export function InlineNotice({
  title,
  message,
}: {
  title: string
  message: string
}) {
  return (
    <section className="surface rounded-[2rem] border border-amber-200 px-6 py-5">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-amber-700">
        {title}
      </p>
      <p className="mt-2 text-sm leading-6 text-[var(--color-muted-foreground)]">
        {message}
      </p>
    </section>
  )
}
