'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { usePathname } from 'next/navigation'
import AppNotifyDialog from './AppNotifyDialog'

export type PromoPlacement = 'banner' | 'listing_cta' | 'listing_sidebar'

type PromoContext = {
  appStoreUrl: string
  isLive: boolean
  openNotify: (placement: PromoPlacement) => void
}

const Ctx = createContext<PromoContext | null>(null)

export function useAppPromo(): PromoContext {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useAppPromo must be used inside AppPromoProvider')
  return ctx
}

// Listing id from /listings/<id>, used to tag the sign-up with the listing they came from.
export function listingIdFromPath(pathname: string): string | null {
  const m = /^\/listings\/([A-Za-z0-9_-]{1,160})\/?$/.exec(pathname || '')
  return m ? m[1] : null
}

export default function AppPromoProvider({
  appStoreUrl,
  children,
}: {
  appStoreUrl: string
  children: React.ReactNode
}) {
  const pathname = usePathname() || '/'
  const [dialog, setDialog] = useState<{ open: boolean; placement: PromoPlacement }>({ open: false, placement: 'banner' })

  const openNotify = useCallback((placement: PromoPlacement) => {
    setDialog({ open: true, placement })
  }, [])
  const close = useCallback(() => setDialog((d) => ({ ...d, open: false })), [])

  const value = useMemo(
    () => ({ appStoreUrl, isLive: appStoreUrl !== '', openNotify }),
    [appStoreUrl, openNotify]
  )

  return (
    <Ctx.Provider value={value}>
      {children}
      {!value.isLive && (
        <AppNotifyDialog
          open={dialog.open}
          placement={dialog.placement}
          listingId={listingIdFromPath(pathname)}
          pagePath={pathname}
          onClose={close}
        />
      )}
    </Ctx.Provider>
  )
}
