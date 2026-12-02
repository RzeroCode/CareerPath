// One page per record (university, program, company, skill): who it is, what it links to, and where the data came from.
// The numbers (outcomes, postings, skills) are on the start page, which "See where it leads" opens with this record chosen.
import { useQuery, type UseQueryResult } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import { api, ApiError, type Schemas } from '@/api/client'
import { useCapped } from '@/components/results/useCapped'
import { Button } from '@/components/ui/button'
import { useFormat, useName } from '@/lib/names'
import { toId, type ProfileKind } from '@/lib/profile'
import { useTitle } from '@/lib/useTitle'

const linkClass = 'font-medium text-link underline-offset-2 hover:underline'
const card = 'rounded-xl border bg-card p-4 shadow-sm sm:p-6'

/** Only web addresses become links: the data is replaceable, so a stored `javascript:` URL must stay text. */
const isWebUrl = (url: string | null | undefined) => !!url && /^https?:\/\//i.test(url)

type Record = { name: string; name_tr?: string; source: Schemas['SourceOut'] }

function useDetail<T>(kind: ProfileKind, fetch: (id: number) => Promise<T>) {
  const id = toId(useParams().id)
  const query = useQuery({ queryKey: ['detail', kind, id], queryFn: () => fetch(id!), enabled: id !== undefined })
  return { id, query }
}

function Page<T extends Record>({ kind, id, query, paths, children }: {
  kind: ProfileKind
  id: number | undefined
  query: UseQueryResult<T>
  paths: string
  children: (data: T) => ReactNode
}) {
  const { t, i18n } = useTranslation()
  const name = useName()
  const data = query.data
  const missing = id === undefined || (query.error instanceof ApiError && query.error.status === 404)
  useTitle(data ? name(data) : missing ? t('notFound.title') : undefined)

  if (missing) {
    return (
      <section className="space-y-3">
        <h1 className="text-2xl font-semibold">{t('notFound.title')}</h1>
        <p className="text-muted-foreground">{t('detail.missing')}</p>
        <Link to="/" className={linkClass}>
          {t('notFound.home')}
        </Link>
      </section>
    )
  }
  if (query.isError) {
    return (
      <div role="alert" className="flex flex-wrap items-center gap-3 rounded-lg bg-warning-soft p-3 text-warning">
        <span>{t('detail.failed')}</span>
        <Button variant="outline" size="sm" onClick={() => void query.refetch()}>
          {t('detail.retry')}
        </Button>
      </div>
    )
  }
  if (!data) {
    return (
      <p role="status" className="text-muted-foreground">
        {t('detail.loading')}
      </p>
    )
  }

  const other = i18n.language === 'tr' ? data.name : data.name_tr
  return (
    <article className="space-y-6">
      <header className="space-y-3">
        <p className="text-sm font-medium text-muted-foreground">{t(`detail.type.${kind}`)}</p>
        <h1 className="text-3xl font-semibold tracking-tight text-primary">{name(data)}</h1>
        {other && other !== name(data) && (
          <p lang={i18n.language === 'tr' ? 'en' : 'tr'} className="text-lg text-muted-foreground">
            {other}
          </p>
        )}
        <Button asChild size="lg">
          <Link to={paths}>{t('detail.showPaths')}</Link>
        </Button>
      </header>
      {children(data)}
      <Source source={data.source} />
    </article>
  )
}

function Card({ title, intro, children }: { title: string; intro?: string; children: ReactNode }) {
  const id = useId()
  return (
    <section aria-labelledby={id} className={card}>
      <h2 id={id} className="text-lg font-semibold">
        {title}
      </h2>
      {intro && <p className="mt-1 text-sm text-muted-foreground">{intro}</p>}
      <div className="mt-4">{children}</div>
    </section>
  )
}

function Facts({ items }: { items: [string, ReactNode][] }) {
  const { t } = useTranslation()
  return (
    <Card title={t('detail.facts')}>
      <dl className="grid gap-4 sm:grid-cols-2">
        {items.map(([label, value]) => (
          <div key={label}>
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="font-medium">{value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  )
}

function Source({ source }: { source: Schemas['SourceOut'] }) {
  const { t } = useTranslation()
  const format = useFormat()
  return (
    <Card title={t('detail.source')}>
      <dl className="grid gap-4 text-sm sm:grid-cols-3">
        <div>
          <dt className="text-muted-foreground">{t('detail.source')}</dt>
          <dd>
            {isWebUrl(source.url) ? (
              <a href={source.url} className={linkClass}>
                {source.name}
              </a>
            ) : (
              source.name
            )}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">{t('detail.licence')}</dt>
          <dd>{source.licence || t('detail.unknown')}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">{t('detail.retrieved')}</dt>
          <dd>{source.fetched_at ? format.date(source.fetched_at) : t('detail.unknown')}</dd>
        </div>
      </dl>
    </Card>
  )
}

function RefList({ items, limit, to }: { items: Schemas['Ref'][]; limit: number; to: (item: Schemas['Ref']) => string }) {
  const name = useName()
  const { shown, listId, toggle } = useCapped(items, limit)
  return (
    <>
      <ul id={listId} className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
        {shown.map((item) => (
          <li key={item.id}>
            <Link to={to(item)} className={linkClass}>
              {name(item)}
            </Link>
          </li>
        ))}
      </ul>
      {toggle}
    </>
  )
}

export function UniversityPage() {
  const { t } = useTranslation()
  const name = useName()
  const { id, query } = useDetail('university', api.university)
  const kind = (k: string) => (k === 'state' || k === 'foundation' ? t(`detail.kinds.${k}`) : t('detail.unknown'))
  return (
    <Page kind="university" id={id} query={query} paths={`/?university=${id}`}>
      {(u) => (
        <>
          <Facts items={[[t('detail.city'), u.city || t('detail.unknown')], [t('detail.kind'), kind(u.kind)]]} />
          <Card title={t('detail.programs')} intro={t('detail.programsIntro')}>
            {u.programs.length ? (
              <ul className="space-y-3">
                {u.programs.map((p, index) => (
                  <li key={`${p.program_type.id}-${index}`} className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <Link to={`/?university=${u.id}&program_type=${p.program_type.id}`} className={linkClass}>
                      {p.name_tr}
                    </Link>
                    <Link to={`/program-types/${p.program_type.id}`} className="text-sm text-muted-foreground underline-offset-2 hover:underline">
                      {name(p.program_type)}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground">{t('detail.noPrograms')}</p>
            )}
          </Card>
        </>
      )}
    </Page>
  )
}

export function ProgramTypePage() {
  const { t } = useTranslation()
  const name = useName()
  const { id, query } = useDetail('program_type', api.programType)
  return (
    <Page kind="program_type" id={id} query={query} paths={`/?program_type=${id}`}>
      {(p) => (
        <>
          <Facts items={[[t('detail.field'), p.field ? name(p.field) : t('detail.unknown')]]} />
          <Card title={t('detail.universities')}>
            {p.universities.length ? (
              <RefList items={p.universities} limit={20} to={(u) => `/universities/${u.id}`} />
            ) : (
              <p className="text-muted-foreground">{t('detail.noUniversities')}</p>
            )}
          </Card>
        </>
      )}
    </Page>
  )
}

export function CompanyPage() {
  const { t } = useTranslation()
  const format = useFormat()
  const { id, query } = useDetail('company', api.company)
  return (
    <Page kind="company" id={id} query={query} paths={`/?company=${id}`}>
      {(c) => (
        <Facts
          items={[
            [t('detail.sector'), c.sector || t('detail.unknown')],
            [t('detail.lastFetched'), c.last_fetched ? format.date(c.last_fetched) : t('detail.neverFetched')],
          ]}
        />
      )}
    </Page>
  )
}

export function SkillPage() {
  const { t } = useTranslation()
  const { id, query } = useDetail('skill', api.skill)
  return (
    <Page kind="skill" id={id} query={query} paths={`/?skills=${id}`}>
      {(s) => (
        <Facts
          items={[
            [t('detail.onetHot'), s.onet_hot ? t('detail.onetHotYes') : t('detail.onetHotNo')],
            ...(isWebUrl(s.esco_uri)
              ? ([[t('detail.esco'), <a key="esco" href={s.esco_uri!} className={`${linkClass} break-all`}>{s.esco_uri}</a>]] as [string, ReactNode][])
              : []),
          ]}
        />
      )}
    </Page>
  )
}
