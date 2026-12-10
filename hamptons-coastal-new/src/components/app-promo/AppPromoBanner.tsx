'use client'

import { useEffect, useState } from 'react'
import { useAppPromo } from './AppPromoProvider'

const DISMISS_KEY = 'hc_app_banner_dismissed_v1'

// Slim top banner in the app's flat dark theme, phones and tablets only.
// Dismissing it is remembered in localStorage.
export default function AppPromoBanner() {
  const { isLive, appStoreUrl, openNotify } = useAppPromo()
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    let dismissed = false
    try {
      dismissed = window.localStorage.getItem(DISMISS_KEY) === '1'
    } catch {
      dismissed = false
    }
    setVisible(!dismissed)
  }, [])

  useEffect(() => {
    const root = document.documentElement
    if (visible) root.setAttribute('data-app-banner', 'on')
    else root.removeAttribute('data-app-banner')
    return () => root.removeAttribute('data-app-banner')
  }, [visible])

  if (!visible) return null

  function dismiss() {
    try {
      window.localStorage.setItem(DISMISS_KEY, '1')
    } catch {
      // Storage blocked: still hide it for this visit.
    }
    setVisible(false)
  }

  return (
    <div
      className="hc-app-theme hc-app-banner fixed inset-x-0 top-0 z-[55] border-b border-[rgba(201,203,209,0.14)] bg-[#141414] text-[#E4E5E9] lg:hidden"
      role="region"
      aria-label="Hamptons Coastal app"
    >
      <div className="flex h-[3.5rem] items-center gap-2.5 pl-1 pr-3">
        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss app banner"
          className="flex h-9 w-7 shrink-0 items-center justify-center text-[#C9CBD1]/70 transition-opacity hover:opacity-60"
        >
          <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M2 2l12 12M14 2L2 14" stroke="currentColor" strokeWidth="1.4" />
          </svg>
        </button>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/app-icon.png"
          alt=""
          width={36}
          height={36}
          className="h-9 w-9 shrink-0 rounded-[8px] border border-[rgba(201,203,209,0.18)]"
        />
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate text-[0.875rem] text-[#E4E5E9]">Hamptons Coastal</p>
          <p className="mt-0.5 text-[0.6875rem] leading-tight text-[#C9CBD1]/80">
            {isLive ? 'Luxury listings and market intelligence' : 'Coming soon to the App Store'}
          </p>
        </div>
        {isLive ? (
          <a href={appStoreUrl} className="hc-app-pill shrink-0" target="_blank" rel="noopener noreferrer">
            Get the app
          </a>
        ) : (
          <button type="button" onClick={() => openNotify('banner')} className="hc-app-pill shrink-0">
            Get notified
          </button>
        )}
      </div>
    </div>
  )
}
