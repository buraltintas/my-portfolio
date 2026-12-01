import type { Locale } from '@/i18n/types'

// Pages the WeDaily app and its App Store listing link to: support (the app's home here),
// privacy and terms. Privacy and terms stay reachable but out of search results.
function trail(label?: { en: string; tr: string }) {
  return (locale: Locale) =>
    label ? [{ name: 'WeDaily', path: '/wedaily' }, { name: label[locale] }] : [{ name: 'WeDaily' }]
}

export const wedailyPages = {
  support: {
    path: '/wedaily',
    title: { en: 'WeDaily Support', tr: 'WeDaily Destek' },
    description: {
      en: 'Help for WeDaily, the shared photo wall for two: pairing, the subscription, unpairing, deleting your account and how to reach support.',
      tr: 'İki kişilik ortak fotoğraf duvarı WeDaily için destek: eşleşme, abonelik, bağı koparma, hesabı silme ve destekle iletişim.',
    },
    index: true,
    trail: trail(),
  },
  privacy: {
    path: '/wedaily/privacy',
    title: { en: 'WeDaily Privacy Policy', tr: 'WeDaily Gizlilik Politikası' },
    description: {
      en: 'What WeDaily collects, why, who can see your photos and how to delete your data.',
      tr: 'WeDaily neyi neden topluyor, fotoğraflarını kim görebiliyor ve verini nasıl silebilirsin.',
    },
    index: false,
    trail: trail({ en: 'Privacy Policy', tr: 'Gizlilik Politikası' }),
  },
  terms: {
    path: '/wedaily/terms',
    title: { en: 'WeDaily Terms of Use', tr: 'WeDaily Kullanım Koşulları' },
    description: {
      en: 'The terms that apply when you use WeDaily, including the subscription and free trial.',
      tr: 'WeDaily kullanılırken geçerli koşullar; abonelik ve ücretsiz deneme dahil.',
    },
    index: false,
    trail: trail({ en: 'Terms of Use', tr: 'Kullanım Koşulları' }),
  },
}

export type WedailyPageKind = keyof typeof wedailyPages
