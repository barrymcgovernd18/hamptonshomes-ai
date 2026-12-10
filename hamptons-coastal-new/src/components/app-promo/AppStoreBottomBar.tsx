'use client'

import { useEffect, useState } from 'react'

const APP_STORE_URL = 'https://apps.apple.com/app/id6759401604'
// Same key as the web app, so closing the bar on one part of hamptonscoastal.com closes it everywhere.
const DISMISS_KEY = 'hc_app_promo_dismissed_at_v1'
const DISMISS_MS = 7 * 24 * 60 * 60 * 1000

function isIOSDevice(): boolean {
  const ua = navigator.userAgent || ''
  if (/iPhone|iPad|iPod/i.test(ua)) return true
  return /Macintosh/i.test(ua) && (navigator.maxTouchPoints || 0) > 1
}

// iOS Safari shows Apple's Smart App Banner, so the bar stays away there.
function isIOSSafari(): boolean {
  if (!isIOSDevice()) return false
  const ua = navigator.userAgent || ''
  if (/CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo|YaBrowser|GSA\//i.test(ua)) return false
  if (/FBAN|FBAV|Instagram|Line\/|Twitter|MicroMessenger|Snapchat|LinkedInApp|Pinterest/i.test(ua)) return false
  return /Safari/i.test(ua)
}

function wasDismissed(): boolean {
  try {
    const at = Number(window.localStorage.getItem(DISMISS_KEY))
    return Number.isFinite(at) && at > 0 && Date.now() - at < DISMISS_MS
  } catch {
    return false
  }
}

export default function AppStoreBottomBar() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const update = () => {
      const narrow = window.innerWidth < 1240
      setVisible(narrow && !isIOSSafari() && !wasDismissed())
    }
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  if (!visible) return null

  function dismiss() {
    try {
      window.localStorage.setItem(DISMISS_KEY, String(Date.now()))
    } catch {
      // storage blocked: hidden for this visit
    }
    setVisible(false)
  }

  return (
    <div
      role="region"
      aria-label="Hamptons Coastal iPhone app"
      data-testid="app-promo-bar"
      className="fixed inset-x-0 bottom-0 z-[45] flex h-[52px] items-center gap-2.5 border-t border-[rgba(201,203,209,0.18)] bg-[#141414] pl-4 pr-1.5 text-[#E4E5E9]"
      style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif', paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <p className="min-w-0 flex-1 truncate text-[14.5px] font-medium">Get the free Hamptons Coastal app</p>
      <a
        href={APP_STORE_URL}
        target="_blank"
        rel="noopener noreferrer"
        data-testid="app-promo-get"
        className="inline-flex h-[34px] shrink-0 items-center justify-center rounded-lg bg-[#C9CBD1] px-[18px] text-[14px] font-semibold text-[#141414]"
      >
        Get
      </a>
      <button
        type="button"
        onClick={dismiss}
        aria-label="Close app prompt"
        className="flex h-9 w-9 shrink-0 items-center justify-center text-[#C9CBD1]/80"
      >
        <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M2 2l12 12M14 2L2 14" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </button>
    </div>
  )
}
