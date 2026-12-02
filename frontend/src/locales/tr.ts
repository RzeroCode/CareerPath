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
  form: {
    title: 'Bildiklerinizi girin',
    hint: 'Bunlardan istediğinizi, istediğiniz kadarını doldurun. Seçtikçe aşağıdaki sonuçlar güncellenir.',
    label: { university: 'Üniversite', program_type: 'Bölüm', company: 'Şirket', skill: 'Becerileriniz' },
    placeholder: {
      university: 'Üniversite ara',
      program_type: 'Bölüm ara',
      company: 'Şirket ara',
      skill: 'Beceri ara, ör. SQL',
    },
    chosen: 'Seçilenler: {{label}}',
    remove: 'Kaldır: {{name}}',
    clear: 'Hepsini temizle',
    loading: 'Yükleniyor…',
    unknown: 'Artık verilerde yok',
    skillsFull: 'En fazla {{max}} beceri ekleyebilirsiniz.',
  },
  search: {
    searching: 'Aranıyor…',
    none: 'Eşleşme yok. Başka bir yazım deneyin.',
    count_one: '{{count}} sonuç',
    count_other: '{{count}} sonuç',
    tooMany: 'Çok fazla arama yapıldı. Bir dakika bekleyip tekrar deneyin.',
    failed: 'Arama şu anda kullanılamıyor. Daha sonra tekrar deneyin.',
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
