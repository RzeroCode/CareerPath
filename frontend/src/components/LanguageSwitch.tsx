import { useTranslation } from 'react-i18next'
import { languages, rememberLanguage, type Language } from '@/i18n'
import { cn } from '@/lib/utils'

const NAMES = { tr: 'Türkçe', en: 'English' }

export function LanguageSwitch() {
  const { t, i18n } = useTranslation()
  const choose = (lng: Language) => {
    rememberLanguage(lng) // only a choice is remembered, not the guess from the browser
    void i18n.changeLanguage(lng)
  }
  return (
    <div role="group" aria-label={t('nav.language')} className="flex rounded-lg border border-input p-0.5">
      {languages.map((lng) => {
        const active = i18n.language === lng
        return (
          <button
            key={lng}
            type="button"
            lang={lng}
            aria-label={`${lng.toUpperCase()} ${NAMES[lng]}`} // keeps the visible TR/EN in the name (WCAG 2.5.3)
            aria-pressed={active}
            onClick={() => choose(lng)}
            className={cn(
              'min-h-9 min-w-11 cursor-pointer rounded-md px-2 text-sm font-medium transition-colors',
              active ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
            )}
          >
            {lng.toUpperCase()}
          </button>
        )
      })}
    </div>
  )
}
