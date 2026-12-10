'use client'

import { useEffect, useState } from 'react'

/** Thin line under the header that fills as the article is read. */
export default function ReadingProgress() {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const onScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight
      setProgress(total > 0 ? Math.min(1, window.scrollY / total) : 0)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <div className="pointer-events-none hc-app-offset-top-header fixed inset-x-0 z-40 h-0.5" aria-hidden="true">
      <div className="h-full origin-left bg-snow" style={{ transform: `scaleX(${progress})` }} />
    </div>
  )
}
