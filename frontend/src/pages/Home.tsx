import { useTranslation } from 'react-i18next'
import { ProfileForm } from '@/components/ProfileForm'
import { Results } from '@/components/results/Results'
import { useTitle } from '@/lib/useTitle'

export function Home() {
  const { t } = useTranslation()
  useTitle()
  return (
    <div className="space-y-8">
      <section className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight text-primary">CareerPath</h1>
        <p className="max-w-2xl text-lg text-muted-foreground">{t('app.tagline')}</p>
      </section>
      <ProfileForm />
      <Results />
    </div>
  )
}
