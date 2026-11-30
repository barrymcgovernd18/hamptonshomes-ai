/** Dark band that opens every page without a hero photograph. */
export default function PageHeader({
  title,
  intro,
  children,
}: {
  title: string
  intro?: string
  children?: React.ReactNode
}) {
  return (
    <section className="border-b border-rule bg-ink-deep text-snow">
      <div className="mx-auto max-w-page px-6 pb-14 pt-16 lg:px-12 lg:pb-20 lg:pt-24">
        <h1 className="display-1">{title}</h1>
        {intro && <p className="lede mt-7 max-w-2xl italic text-snow/65">{intro}</p>}
        {children}
      </div>
    </section>
  )
}
