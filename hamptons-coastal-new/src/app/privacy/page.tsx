import type { Metadata } from 'next'
import LegalDocPage from '@/components/LegalDocPage'
import { PRIVACY } from '@/lib/legal-content'

export const metadata: Metadata = {
  alternates: { canonical: '/privacy' },
  title: 'Privacy Policy',
  description: 'Privacy Policy for Hamptons Coastal.',
}

export default function PrivacyPage() {
  return <LegalDocPage doc={PRIVACY} />
}
