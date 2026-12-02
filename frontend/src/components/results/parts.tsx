import { useId, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { Schemas } from '@/api/client'
import { useFormat } from '@/lib/names'

export type Basis = 'figures' | 'postings' | 'universities'

/** One result card: what it is, the result, and where its numbers come from. */
export function Section({ title, intro, evidence, basis, children }: {
  title: string
  intro: string
  evidence: Schemas['Evidence']
  basis: Basis
  children: ReactNode
}) {
  const id = useId()
  return (
    <section aria-labelledby={id} className="rounded-xl border bg-card p-4 shadow-sm sm:p-6">
      <h3 id={id} className="text-lg font-semibold">
        {title}
      </h3>
      <p className="mt-1 text-sm text-muted-foreground">{intro}</p>
      <div className="mt-4">{children}</div>
      <Evidence evidence={evidence} basis={basis} />
    </section>
  )
}

function Evidence({ evidence, basis }: { evidence: Schemas['Evidence']; basis: Basis }) {
  const { t } = useTranslation()
  const format = useFormat()
  if (!evidence.sources.length && !evidence.sample_size) return null
  const parts = [
    evidence.sources.length ? t('results.sources', { list: format.list(evidence.sources) }) : '',
    evidence.as_of ? t('results.asOf', { date: format.date(evidence.as_of) }) : '',
    t(`results.basis.${basis}`, { count: evidence.sample_size }),
  ].filter(Boolean)
  return <p className="mt-4 border-t pt-3 text-sm text-muted-foreground">{parts.join(' · ')}</p>
}

/** A share of the largest value, drawn as a bar. The number is always in the text beside it. */
export function Bar({ value, max }: { value: number; max: number }) {
  return (
    <div aria-hidden="true" className="h-1.5 w-full rounded-full bg-primary/10">
      <div className="h-full rounded-full bg-primary" style={{ width: `${max > 0 ? Math.max(4, (value / max) * 100) : 0}%` }} />
    </div>
  )
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="text-muted-foreground">{children}</p>
}
