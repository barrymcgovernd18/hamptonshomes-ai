import type { Metadata } from 'next'
import LegalDocPage from '@/components/LegalDocPage'
import { TERMS } from '@/lib/legal-content'

export const metadata: Metadata = {
  alternates: { canonical: '/terms' },
  title: 'Terms of Use',
  description: 'Terms of Use for Hamptons Coastal.',
}

export default function TermsPage() {
  return <LegalDocPage doc={TERMS} />
}
