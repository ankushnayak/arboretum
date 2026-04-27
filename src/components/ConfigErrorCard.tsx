export function ConfigErrorCard({
  title,
  message,
}: {
  title: string
  message: string
}) {
  return (
    <div className="page-shell">
      <section className="surface rounded-[2rem] border border-red-200 px-6 py-8 sm:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--color-danger)]">
          Configuration issue
        </p>
        <h1 className="mt-3 font-serif text-3xl font-semibold text-[var(--color-foreground)] sm:text-4xl">
          {title}
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-[var(--color-muted-foreground)]">
          {message}
        </p>
      </section>
    </div>
  )
}
