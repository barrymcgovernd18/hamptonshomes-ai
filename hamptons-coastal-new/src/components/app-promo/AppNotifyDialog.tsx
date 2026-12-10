'use client'

import { useEffect, useId, useRef, useState } from 'react'
import type { PromoPlacement } from './AppPromoProvider'

type Props = {
  open: boolean
  placement: PromoPlacement
  listingId: string | null
  pagePath: string
  onClose: () => void
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export default function AppNotifyDialog({ open, placement, listingId, pagePath, onClose }: Props) {
  const titleId = useId()
  const emailRef = useRef<HTMLInputElement>(null)
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [company, setCompany] = useState('') // honeypot
  const [status, setStatus] = useState<'idle' | 'sending' | 'done'>('idle')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    const t = window.setTimeout(() => emailRef.current?.focus(), 60)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
      window.clearTimeout(t)
    }
  }, [open, onClose])

  if (!open) return null

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    const cleanEmail = email.trim().toLowerCase()
    if (!EMAIL_RE.test(cleanEmail)) {
      setError('Please enter a valid email address.')
      emailRef.current?.focus()
      return
    }
    setStatus('sending')
    try {
      const res = await fetch('/api/app-notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, phone: phone.trim(), company, listingId, placement, pagePath }),
      })
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string }
      if (!res.ok || !data.ok) {
        setStatus('idle')
        setError(data.error || 'Something went wrong. Please try again.')
        return
      }
      setStatus('done')
    } catch {
      setStatus('idle')
      setError('Something went wrong. Please try again.')
    }
  }

  return (
    <div
      className="hc-app-theme fixed inset-0 z-[80] flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center sm:p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative w-full max-w-[26rem] border-t border-[rgba(201,203,209,0.18)] bg-[#1C1C1C] px-6 pb-[max(1.75rem,env(safe-area-inset-bottom))] pt-7 text-[#E4E5E9] shadow-2xl sm:border sm:px-8 sm:pb-8"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center text-[#C9CBD1] transition-opacity hover:opacity-60"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M2 2l12 12M14 2L2 14" stroke="currentColor" strokeWidth="1.25" />
          </svg>
        </button>

        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/app-icon.png" alt="" width={44} height={44} className="h-11 w-11 rounded-[10px] border border-[rgba(201,203,209,0.2)]" />
          <div>
            <p className="text-[0.6875rem] uppercase tracking-[0.22em] text-[#C9CBD1]">Hamptons Coastal</p>
            <p className="mt-1 text-[0.8125rem] text-[#C9CBD1]/75">Coming soon to the App Store</p>
          </div>
        </div>

        {status === 'done' ? (
          <div className="mt-7" role="status" aria-live="polite">
            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#C9CBD1]/60">
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                <path d="M3.5 9.5l3.5 3.5 7.5-8" stroke="#E4E5E9" strokeWidth="1.4" />
              </svg>
            </div>
            <h2 id={titleId} className="mt-5 text-[1.625rem] leading-tight">
              You are on the list.
            </h2>
            <p className="mt-3 text-[1rem] leading-relaxed text-[#C9CBD1]">
              We will let you know as soon as the Hamptons Coastal app is on the App Store.
            </p>
            <button type="button" onClick={onClose} className="hc-app-button mt-7 w-full">
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="mt-7">
            <h2 id={titleId} className="text-[1.625rem] leading-tight">
              Be first to get the app.
            </h2>
            <p className="mt-3 text-[1rem] leading-relaxed text-[#C9CBD1]">
              Leave your email and we will tell you the moment it launches.
            </p>

            <label className="mt-6 block text-[0.6875rem] uppercase tracking-[0.2em] text-[#C9CBD1]" htmlFor={`${titleId}-email`}>
              Email
            </label>
            <input
              ref={emailRef}
              id={`${titleId}-email`}
              type="email"
              inputMode="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="hc-app-input mt-2"
              placeholder="you@example.com"
            />

            <label className="mt-5 block text-[0.6875rem] uppercase tracking-[0.2em] text-[#C9CBD1]" htmlFor={`${titleId}-phone`}>
              Phone <span className="normal-case tracking-normal text-[#C9CBD1]/60">(optional)</span>
            </label>
            <input
              id={`${titleId}-phone`}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="hc-app-input mt-2"
              placeholder="(631) 555 0100"
            />

            {/* Honeypot: hidden from people, filled in by bots. */}
            <div className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
              <label htmlFor={`${titleId}-company`}>Company</label>
              <input
                id={`${titleId}-company`}
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
              />
            </div>

            {error && (
              <p className="mt-4 text-[0.875rem] text-[#E4E5E9]" role="alert">
                {error}
              </p>
            )}

            <button type="submit" disabled={status === 'sending'} className="hc-app-button mt-7 w-full disabled:opacity-60">
              {status === 'sending' ? 'Sending' : 'Notify me'}
            </button>
            <p className="mt-4 text-center text-[0.75rem] leading-relaxed text-[#C9CBD1]/60">
              We only use this to tell you about the app launch.
            </p>
          </form>
        )}
      </div>
    </div>
  )
}
