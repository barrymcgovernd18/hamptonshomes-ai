import type { Metadata } from 'next'
import PageHeader from '@/components/PageHeader'
import JsonLd from '@/components/JsonLd'
import { faqPageJsonLd } from '@/lib/schema'

export const metadata: Metadata = {
  alternates: { canonical: '/support' },
  title: 'Support',
  description: 'Get help with Hamptons Coastal. Contact our team for support.',
}

const supportFaqs = [
            {
              q: 'What is Hamptons Coastal?',
              a: 'Hamptons Coastal is a free luxury real estate platform and publication covering The Hamptons and other premier markets across the United States. It has editorial news coverage, market reports, AI Comps value estimates and interactive parcel maps.',
            },
            {
              q: 'Is the app free?',
              a: 'Yes. The app is free to download and free to use. You can browse reports and parcels without an account. After a few comps and parcel taps the app asks for a free account, which also lets you save items and set street alerts.',
            },
            {
              q: 'How accurate are the value estimates?',
              a: 'They are estimates from public sales records and our own model. They are not appraisals, and they should not be used for a sale, purchase, loan or tax decision. If an estimate looks wrong, tap Seem off? on the estimate card and tell us. For a value you can rely on, ask a licensed appraiser or broker.',
            },
            {
              q: 'How do I delete my account?',
              a: 'Open the More tab in the app and tap Delete account. It removes your account, sign-in sessions, agent profile, street alerts and notification link. You can also email info@hamptonscoastal.com.',
            },
            {
              q: 'I am an agent. How do I share listings?',
              a: 'Go to More, then Agent login, and sign up with your name, brokerage and work email. Once you are in, you can build shareable pages with your name and brokerage on the card.',
            },
            {
              q: 'I found an error in an article. How do I report it?',
              a: 'We take accuracy seriously. Email us at info@hamptonscoastal.com with the article title and the correction, and our editorial team will review it promptly.',
            },
            {
              q: 'Where does your data come from?',
              a: 'Our editorial content is researched using public records, brokerage reports, and verified industry sources. Market data and estimates use public records and our own analysis. Read our Terms of Use and Privacy Policy for details.',
            },
]

export default function SupportPage() {
  return (
    <>
    <JsonLd data={faqPageJsonLd(supportFaqs)} />
    <PageHeader title="How can we help?" />
    <div className="px-6 py-16 lg:py-24">
      <div className="max-w-3xl mx-auto">

        <div className="space-y-6 text-snow/80 text-lg leading-relaxed mb-16">
          <p>
            If you have questions about the Hamptons Coastal app or website, need help with 
            your account, or want to report an issue, we&apos;re here to help.
          </p>
          
          <div className="bg-panel border border-rule p-8">
            <h3 className="font-serif text-xl text-snow mb-3">Contact Us</h3>
            <p className="text-snow/70 mb-4">
              Email us and we&apos;ll get back to you as quickly as possible.
            </p>
            <a 
              href="mailto:info@hamptonscoastal.com" 
              className="inline-block button"
            >
              info@hamptonscoastal.com
            </a>
          </div>
        </div>

        <h2 className="font-serif text-2xl text-snow mb-8">Frequently Asked Questions</h2>

        <div className="space-y-8">
          {supportFaqs.map((faq, i) => (
            <div key={i} className="border-b border-rule pb-6">
              <h3 className="font-serif text-lg text-snow mb-3">{faq.q}</h3>
              <p className="text-snow/70 leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
    </>
  )
}
