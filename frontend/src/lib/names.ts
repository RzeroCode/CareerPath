import { useTranslation } from 'react-i18next'

type Named = { name: string; name_tr?: string }

/** The record's Turkish name on the Turkish screen when it has one, else its English name. */
export function useName() {
  const { i18n } = useTranslation()
  return (item: Named) => (i18n.language === 'tr' && item.name_tr ? item.name_tr : item.name)
}

/** Numbers and dates in the screen's language (1.234,5 in Turkish). */
export function useFormat() {
  const { i18n } = useTranslation()
  const locale = i18n.language === 'tr' ? 'tr-TR' : 'en-GB'
  return {
    number: (n: number, digits = 0) => n.toLocaleString(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits }),
    ratio: (n: number) => n.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 2 }), // 7,0 / 1,04
    percent: (n: number) => (n / 100).toLocaleString(locale, { style: 'percent', maximumFractionDigits: 1 }), // %80,8 in Turkish
    list: (items: string[]) => new Intl.ListFormat(locale, { type: 'conjunction' }).format(items),
    // Date part only, read as a local date, so 2026-11-26 never shows as the 25th west of UTC.
    date: (iso: string) =>
      new Date(`${iso.slice(0, 10)}T00:00:00`).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' }),
  }
}
