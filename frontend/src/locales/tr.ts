import type { en } from './en'

type Messages<T> = { [K in keyof T]: T[K] extends string ? string : Messages<T[K]> }

export const tr: Messages<typeof en> = {
  app: {
    tagline: 'Bir bölüm insanı nereye götürür: mezunların durumu, şu an kimlerin işe aldığı ve işverenlerin aradığı beceriler. Her sayının kaynağı yanında.',
  },
  nav: {
    skip: 'İçeriğe geç',
    home: 'CareerPath, ana sayfa',
    language: 'Dil',
    apiDocs: 'API',
  },
  footer: {
    data: 'Veriler: YÖK Atlas, TÜİK, şirketlerin iş ilanı sayfaları ve O*NET.',
  },
  notFound: {
    title: 'Sayfa bulunamadı',
    body: 'Bu adreste bir şey yok.',
    home: 'Ana sayfaya git',
  },
  error: {
    title: 'Bir sorun oluştu',
    body: 'Sayfa gösterilemedi. Tekrar deneyin ya da ana sayfaya dönün.',
    retry: 'Tekrar dene',
  },
}
