import Link from 'next/link'

export default function SectionHeading({
  title,
  note,
  href,
  linkLabel,
  onStone = false,
}: {
  title: string
  note?: string
  href?: string
  linkLabel?: string
  onStone?: boolean
}) {
  const text = onStone ? 'text-night' : 'text-snow'

  return (
    <div className={`flex flex-wrap items-end justify-between gap-x-10 gap-y-4 border-b pb-6 lg:pb-8 ${onStone ? 'border-night/20' : 'border-rule'}`}>
      <div>
        <h2 className={`display-2 ${text}`}>{title}</h2>
        {note && <p className={`lede mt-4 italic ${onStone ? 'text-night/60' : 'text-snow/60'}`}>{note}</p>}
      </div>
      {href && linkLabel && (
        <Link href={href} className={`cta ${text}`}>
          {linkLabel}
        </Link>
      )}
    </div>
  )
}
