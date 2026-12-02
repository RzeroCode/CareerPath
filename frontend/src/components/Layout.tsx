import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, Outlet, ScrollRestoration, useLocation } from 'react-router'
import { LanguageSwitch } from './LanguageSwitch'
import { Logo } from './Logo'

// O*NET's required attribution, word for word in both languages: a translation might not count as the credit.
const ONET_CREDIT =
  'Includes information from the O*NET 31.0 Database by the U.S. Department of Labor, Employment and Training ' +
  'Administration (USDOL/ETA). Used under the CC BY 4.0 license. O*NET® is a trademark of USDOL/ETA. CareerPath has ' +
  'modified all or some of this information. USDOL/ETA has not approved, endorsed, or tested these modifications.'

export function Layout() {
  const { t } = useTranslation()
  const { pathname } = useLocation()
  const main = useRef<HTMLElement>(null)
  const shown = useRef(pathname)

  useEffect(() => {
    // After moving to another screen, start keyboard and screen-reader users at its content, not at the old spot.
    if (shown.current !== pathname) main.current?.focus({ preventScroll: true }) // ScrollRestoration owns the scroll
    shown.current = pathname
  }, [pathname])

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        {t('nav.skip')}
      </a>
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
          <Link to="/" aria-label={t('nav.home')} className="flex items-center gap-2 rounded-md text-lg font-semibold text-primary">
            <Logo className="size-8" />
            CareerPath
          </Link>
          <LanguageSwitch />
        </div>
      </header>
      <main id="main" ref={main} tabIndex={-1} className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 focus:outline-none">
        <Outlet />
      </main>
      <footer className="border-t bg-card">
        <div className="mx-auto max-w-5xl space-y-2 px-4 py-6 text-sm text-muted-foreground">
          <p>
            {t('footer.data')}{' '}
            <a href="/api/docs" className="text-link underline underline-offset-2">
              {t('nav.apiDocs')}
            </a>
          </p>
          <p lang="en" className="text-xs leading-relaxed">
            {ONET_CREDIT}
          </p>
        </div>
      </footer>
      <ScrollRestoration />
    </div>
  )
}
