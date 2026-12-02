import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { en } from './locales/en'
import { tr } from './locales/tr'

export const languages = ['tr', 'en'] as const
export type Language = (typeof languages)[number]

const KEY = 'careerpath.lang'

function initialLanguage(): Language {
  try {
    const saved = localStorage.getItem(KEY)
    if (saved === 'tr' || saved === 'en') return saved
  } catch {
    // storage blocked (private mode): fall back to the browser language
  }
  return navigator.language.toLowerCase().startsWith('tr') ? 'tr' : 'en'
}

export function rememberLanguage(lng: Language) {
  try {
    localStorage.setItem(KEY, lng)
  } catch {
    // not remembered, still switched
  }
}

i18n.on('languageChanged', (lng) => {
  document.documentElement.lang = lng
})

void i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, tr: { translation: tr } },
  lng: initialLanguage(),
  fallbackLng: 'en',
  interpolation: { escapeValue: false }, // React escapes
})

export default i18n
