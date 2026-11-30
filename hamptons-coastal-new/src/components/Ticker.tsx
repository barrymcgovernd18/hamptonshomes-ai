import Link from 'next/link'

/** A slow line of the latest headlines. Pauses when hovered. */
export default function Ticker({ items }: { items: { href: string; title: string; location: string }[] }) {
  if (items.length === 0) return null
  const run = [...items, ...items]

  return (
    <div className="ticker overflow-hidden border-y border-rule bg-panel py-5" aria-label="Latest headlines">
      <div className="ticker-track flex w-max items-center">
        {run.map((item, i) => (
          <Link
            key={i}
            href={item.href}
            aria-hidden={i >= items.length ? 'true' : undefined}
            tabIndex={i >= items.length ? -1 : undefined}
            className="flex shrink-0 items-center whitespace-nowrap pr-14 text-[1.0625rem] text-snow/75 transition-colors hover:text-snow"
          >
            <span className="label mr-5 text-tide">{item.location}</span>
            {item.title}
            <span className="ml-14 h-1.5 w-1.5 rotate-45 bg-tide/60" aria-hidden="true" />
          </Link>
        ))}
      </div>
    </div>
  )
}
