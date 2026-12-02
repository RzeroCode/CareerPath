import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'

/** The first `limit` items, and a button to show the rest. */
export function useCapped<T>(items: T[], limit: number) {
  const { t } = useTranslation()
  const [all, setAll] = useState(false)
  const listId = useId()
  const shown = all ? items : items.slice(0, limit)
  const toggle =
    items.length > limit ? (
      <Button variant="link" className="mt-2 h-auto px-0 text-link" aria-expanded={all} aria-controls={listId} onClick={() => setAll(!all)}>
        {all ? t('results.showLess') : t('results.showAll', { count: items.length })}
      </Button>
    ) : null
  return { shown, listId, toggle }
}
