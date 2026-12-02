import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router'
import { ApiError } from '@/api/client'
import { useRecommendations } from '@/api/queries'
import { Button } from '@/components/ui/button'
import { readProfile, toApiProfile } from '@/lib/profile'
import { cn } from '@/lib/utils'
import { CompaniesHiring, Outcomes, ProgramsAskedFor, Skills, Universities } from './sections'

const NO_MATCH = 'No program matches all of: ' // the engine's note; shown in the screen's language

export function Results() {
  const { t } = useTranslation()
  const [params] = useSearchParams()
  const profile = toApiProfile(readProfile(params))
  const results = useRecommendations(profile)

  const status = !profile ? '' : results.isFetching ? t('results.loading') : results.isSuccess ? t('results.updated') : ''
  const error = results.error
  const problem = !error
    ? ''
    : error instanceof ApiError && error.status === 422
      ? t('results.gone')
      : error instanceof ApiError && error.status === 429
        ? t('results.tooMany')
        : t('results.failed')

  const data = results.data
  const sections = data?.sections

  return (
    <section aria-labelledby="results-heading" className="space-y-4">
      <h2 id="results-heading" className="text-xl font-semibold">
        {t('results.heading')}
      </h2>
      <p role="status" className="sr-only">
        {status}
      </p>

      {!profile && <p className="text-muted-foreground">{t('results.empty')}</p>}

      {profile && problem && (
        <div role="alert" className="flex flex-wrap items-center gap-3 rounded-lg bg-warning-soft p-3 text-warning">
          <span>{problem}</span>
          {!(error instanceof ApiError && error.status === 422) && (
            <Button variant="outline" size="sm" onClick={() => void results.refetch()}>
              {t('results.retry')}
            </Button>
          )}
        </div>
      )}

      {profile && !data && results.isLoading && <Loading />}

      {profile && data && !problem && (
        <div aria-busy={results.isPlaceholderData} className={cn('space-y-4 transition-opacity', results.isPlaceholderData && 'opacity-60')}>
          {data.notes.map((note) => (
            <p key={note} className="rounded-lg bg-warning-soft p-3 text-warning">
              {note.startsWith(NO_MATCH) ? t('results.noMatch', { names: note.slice(NO_MATCH.length).replace(/\.$/, '') }) : note}
            </p>
          ))}
          {sections?.outcomes && <Outcomes data={sections.outcomes} />}
          {sections && <CompaniesHiring data={sections.companies_hiring} />}
          {sections?.skills && <Skills data={sections.skills} />}
          {sections?.programs_asked_for && <ProgramsAskedFor data={sections.programs_asked_for} />}
          {sections?.universities && <Universities data={sections.universities} />}
        </div>
      )}
    </section>
  )
}

function Loading() {
  return (
    <div className="space-y-4" aria-hidden="true">
      {[0, 1].map((i) => (
        <div key={i} className="space-y-3 rounded-xl border bg-card p-6">
          <div className="h-5 w-48 animate-pulse rounded bg-muted" />
          <div className="h-4 w-full animate-pulse rounded bg-muted" />
          <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
        </div>
      ))}
    </div>
  )
}
