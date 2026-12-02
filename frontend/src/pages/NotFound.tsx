import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { useTitle } from '@/lib/useTitle'

export function NotFound() {
  const { t } = useTranslation()
  useTitle(t('notFound.title'))
  return (
    <section className="space-y-3">
      <h1 className="text-2xl font-semibold">{t('notFound.title')}</h1>
      <p className="text-muted-foreground">{t('notFound.body')}</p>
      <Link to="/" className="text-link underline underline-offset-2">
        {t('notFound.home')}
      </Link>
    </section>
  )
}
