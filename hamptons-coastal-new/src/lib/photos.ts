// Tells real property photographs apart from the curated stock library.
//
// Stock library files in Supabase are named `lib_<market>_<subject>.jpg` or
// `<market>-NN.jpg`. Anything on Unsplash is stock too. Everything else
// (for example `billy_joel_middlesea.jpg`) is treated as a real photograph.
//
// The website never shows stock photographs. Articles that only have a stock
// image are laid out as type-only stories. Set SHOW_STOCK_PHOTOS to true to
// bring the stock images back.

export const SHOW_STOCK_PHOTOS = false

// `og-*` is the branded Hamptons Coastal social card, used as a placeholder
// on articles that have no photograph of their own.
const STOCK_FILE = /^(lib_|og[-_]|(hamptons|palm-?beach|miami|aspen)-\d+\.)/i

export function isStockPhoto(url?: string | null): boolean {
  if (!url) return false
  if (/unsplash\.com/i.test(url)) return true
  const file = url.split('?')[0].split('/').pop() || ''
  return STOCK_FILE.test(file)
}

/** The image to display for a story, or null when it should run without one. */
export function displayPhoto(url?: string | null): string | null {
  if (!url) return null
  if (!SHOW_STOCK_PHOTOS && isStockPhoto(url)) return null
  return url
}
