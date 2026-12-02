import { Check, Flame } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import type { Schemas } from '@/api/client'
import { useFormat, useName } from '@/lib/names'
import { Bar, Empty, Section } from './parts'
import { useCapped } from './useCapped'

const linkClass = 'font-medium text-link underline-offset-2 hover:underline'

export function Outcomes({ data }: { data: Schemas['Outcomes'] }) {
  const { t } = useTranslation()
  const name = useName()
  const format = useFormat()
  const value = (f: Schemas['OutcomeFigure']) =>
    f.metric === 'months_to_first_job' ? t('outcomes.months', { value: format.number(f.value, 1) }) : format.percent(f.value)

  return (
    <Section title={t('outcomes.title')} intro={t('outcomes.intro')} evidence={data.evidence} basis="figures">
      <div className="space-y-6">
        {data.items.map((item) => (
          <div key={item.program_type.id} className="space-y-3">
            <h4 className="font-medium">
              <Link to={`/program-types/${item.program_type.id}`} className={linkClass}>
                {name(item.program_type)}
              </Link>
            </h4>
            {item.figures.length ? (
              <dl className="grid gap-3 sm:grid-cols-3">
                {item.figures.map((f) => (
                  <div key={f.metric} className="rounded-lg bg-muted p-3">
                    <dt className="text-sm text-muted-foreground">{t(`outcomes.metric.${f.metric}`)}</dt>
                    <dd className="text-2xl font-semibold tabular-nums">{value(f)}</dd>
                    <dd className="text-xs text-muted-foreground">
                      {t('outcomes.year', { year: f.year })} ·{' '}
                      {f.sample_size === null ? t('outcomes.sampleUnknown') : t('outcomes.sample', { count: f.sample_size })}
                    </dd>
                    {f.level === 'field' && <dd className="mt-1 text-xs text-warning">{t('outcomes.fieldLevel')}</dd>}
                  </div>
                ))}
              </dl>
            ) : (
              <Empty>{t('outcomes.none')}</Empty>
            )}
          </div>
        ))}
      </div>
    </Section>
  )
}

export function CompaniesHiring({ data }: { data: Schemas['CompaniesHiring'] }) {
  const { t } = useTranslation()
  const name = useName()
  const { shown, listId, toggle } = useCapped(data.items, 10)
  const max = data.items[0]?.open_postings ?? 0
  return (
    <Section title={t('companies.title')} intro={t('companies.intro')} evidence={data.evidence} basis="postings">
      {data.items.length ? (
        <>
          <ol id={listId} className="space-y-3">
            {shown.map((item) => (
              <li key={item.company.id} className="space-y-1">
                <div className="flex items-baseline justify-between gap-3">
                  <Link to={`/companies/${item.company.id}`} className={linkClass}>
                    {name(item.company)}
                  </Link>
                  <span className="shrink-0 text-sm tabular-nums text-muted-foreground">
                    {t('companies.postings', { count: item.open_postings })}
                  </span>
                </div>
                <Bar value={item.open_postings} max={max} />
              </li>
            ))}
          </ol>
          {toggle}
        </>
      ) : (
        <Empty>{t('companies.none')}</Empty>
      )}
      <p className="mt-4 text-sm text-muted-foreground">{t('companies.tracked', { count: data.companies_tracked })}</p>
    </Section>
  )
}

export function Skills({ data }: { data: Schemas['Skills'] }) {
  const { t } = useTranslation()
  const name = useName()
  const format = useFormat()
  const { shown, listId, toggle } = useCapped(data.items, 10)
  const max = data.items[0]?.lift ?? 0

  let body
  if (!data.enough_data) {
    body = (
      <p className="rounded-lg bg-warning-soft p-3 text-warning">
        {t('skills.notEnough', {
          postings: data.scope_postings,
          companies: data.scope_companies,
          needPostings: data.needs.postings,
          needCompanies: data.needs.companies,
        })}
      </p>
    )
  } else if (!data.items.length) {
    body = <Empty>{t('skills.none', { perSkill: data.needs.per_skill })}</Empty>
  } else {
    body = (
      <>
        <ol id={listId} className="space-y-3">
          {shown.map((item) => (
            <li key={item.skill.id} className="space-y-1">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <Link to={`/skills/${item.skill.id}`} className={linkClass}>
                  {name(item.skill)}
                </Link>
                {item.held && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-2 py-0.5 text-xs font-medium text-success">
                    <Check className="size-3.5" aria-hidden="true" />
                    {t('skills.held')}
                  </span>
                )}
                {item.onet_hot && (
                  <span
                    title={t('skills.hotHint')}
                    className="inline-flex items-center gap-1 rounded-full bg-info-soft px-2 py-0.5 text-xs font-medium text-info"
                  >
                    <Flame className="size-3.5" aria-hidden="true" />
                    {t('skills.hot')}
                  </span>
                )}
              </div>
              <Bar value={item.lift - 1} max={max - 1} /> {/* from 1×: as often as in all postings */}
              <p className="text-sm text-muted-foreground">
                {t('skills.lift', { value: format.ratio(item.lift) })} · {t('skills.mentions', { count: item.mentions })}
              </p>
            </li>
          ))}
        </ol>
        {toggle}
        {data.items.some((item) => item.onet_hot) && <p className="mt-3 text-xs text-muted-foreground">{t('skills.hotHint')}</p>}
      </>
    )
  }

  return (
    <Section title={t('skills.title')} intro={t('skills.intro')} evidence={data.evidence} basis="postings">
      {body}
    </Section>
  )
}

export function ProgramsAskedFor({ data }: { data: Schemas['ProgramsAskedFor'] }) {
  const { t } = useTranslation()
  const name = useName()
  const max = data.items[0]?.open_postings ?? 0
  return (
    <Section title={t('programs.title')} intro={t('programs.intro')} evidence={data.evidence} basis="postings">
      {data.items.length ? (
        <ol className="space-y-3">
          {data.items.map((item) => (
            <li key={item.program_type.id} className="space-y-1">
              <div className="flex items-baseline justify-between gap-3">
                <Link to={`/program-types/${item.program_type.id}`} className={linkClass}>
                  {name(item.program_type)}
                </Link>
                <span className="shrink-0 text-sm tabular-nums text-muted-foreground">
                  {t('programs.postings', { count: item.open_postings })}
                </span>
              </div>
              <Bar value={item.open_postings} max={max} />
            </li>
          ))}
        </ol>
      ) : (
        <Empty>{t('programs.none')}</Empty>
      )}
    </Section>
  )
}

export function Universities({ data }: { data: Schemas['Universities'] }) {
  const { t } = useTranslation()
  const name = useName()
  const { shown, listId, toggle } = useCapped(data.items, 12)
  return (
    <Section title={t('universities.title')} intro={t('universities.intro')} evidence={data.evidence} basis="universities">
      {data.items.length ? (
        <>
          <ul id={listId} className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
            {shown.map((item) => (
              <li key={item.id}>
                <Link to={`/universities/${item.id}`} className={linkClass}>
                  {name(item)}
                </Link>
              </li>
            ))}
          </ul>
          {toggle}
        </>
      ) : (
        <Empty>{t('universities.none')}</Empty>
      )}
    </Section>
  )
}
