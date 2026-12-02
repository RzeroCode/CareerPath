import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'

/** Last resort when a screen crashes: no stack trace, a way out. */
export function RouteError() {
  const { t } = useTranslation()
  return (
    <main className="mx-auto max-w-5xl space-y-3 px-4 py-8">
      <h1 className="text-2xl font-semibold">{t('error.title')}</h1>
      <p className="text-muted-foreground">{t('error.body')}</p>
      <div className="flex gap-3">
        <Button onClick={() => window.location.reload()}>{t('error.retry')}</Button>
        <Button variant="outline" asChild>
          <a href="/">{t('notFound.home')}</a>
        </Button>
      </div>
    </main>
  )
}
