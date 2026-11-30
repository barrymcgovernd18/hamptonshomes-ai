// Pulls the headline figure out of an article title, for the
// "By the numbers" section. Nothing is invented: a story appears there only
// when its own headline states a dollar amount.
//
//   "Historic Dune Cottage Sells for $72 Million ..."  ->  "$72M"
//   "Stephen Ross Bets Another $2.5 Billion ..."       ->  "$2.5B"
//   "... What $5M–$15M Actually Buys"                  ->  null (a range, not a figure)

export function headlineFigure(title: string): string | null {
  const matches = Array.from(title.matchAll(/\$\s?(\d[\d,]*(?:\.\d+)?)\s?(billion|million|bn|mm|[bmk])?\b/gi))
  if (matches.length !== 1) return null
  const [, amount, unitRaw] = matches[0]
  const unit = (unitRaw || '').toLowerCase()
  const suffix = unit.startsWith('b') ? 'B' : unit.startsWith('m') ? 'M' : unit === 'k' ? 'K' : ''
  if (!suffix && amount.replace(/[,.]/g, '').length < 6) return null
  return `$${amount}${suffix}`
}
