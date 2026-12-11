import PageHeader from '@/components/PageHeader'
import type { LegalDoc } from '@/lib/legal-content'

/** Renders a Terms or Privacy document from src/lib/legal-content.ts (the same text the app shows). */
export default function LegalDocPage({ doc }: { doc: LegalDoc }) {
  return (
    <>
      <PageHeader title={doc.title} />
      <div className="px-6 py-16 lg:py-24">
        <div className="max-w-3xl mx-auto">
          <p className="text-snow/60 text-sm mb-6">Last updated: {doc.updated}</p>
          <p className="text-snow/80 leading-relaxed mb-4">{doc.intro}</p>
          <p className="text-snow/50 text-sm mb-12">This is a plain-language business document, not legal advice.</p>

          <div className="space-y-8 text-snow/80 leading-relaxed">
            {doc.sections.map((s) => (
              <section key={s.title}>
                <h2 className="font-serif text-xl text-snow mb-3">{s.title}</h2>
                {(s.paras ?? []).map((p, i) => (
                  <p key={i} className="mb-4">{p}</p>
                ))}
                {s.bullets && s.bullets.length > 0 && (
                  <ul className="list-disc list-inside space-y-2 mt-3 text-snow/70">
                    {s.bullets.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                )}
                {s.after && <p className="mt-4">{s.after}</p>}
              </section>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
