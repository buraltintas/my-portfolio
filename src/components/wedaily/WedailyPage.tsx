'use client'

import Link from 'next/link'
import { siteConfig } from '@/data/site'
import { useLocale } from '@/i18n/useLocale'
import { wedailyLegal } from '@/data/wedailyLegal'
import type { WedailyPageKind } from '@/data/wedailyPages'

type Section = { heading: string; body: string }
type Support = { title: string; intro: string; sections: Section[] }

// The support page is written here. Privacy and terms are the app's own text,
// rendered unchanged from wedailyLegal.
const support: { en: Support; tr: Support } = {
  en: {
    title: 'WeDaily Support',
    intro:
      "WeDaily is a shared photo wall for two. Each of you shares one photo, a short note or a drawing a day, and your partner sees it on their iPhone Home Screen widget. The answers below cover the common questions. For anything else, email us.",
    sections: [
      {
        heading: 'Pairing with your partner',
        body: 'One of you sends an invite from the app and the other joins with its code. An invite is valid for 24 hours. Each person can be paired with one person at a time.',
      },
      {
        heading: 'The subscription',
        body: 'The person who creates the pair subscribes, and one subscription covers both of you. The partner who joins with a code never pays. The yearly plan starts with a 7-day free trial for new subscribers. You can cancel any time in your Apple ID settings: Settings > your name > Subscriptions.',
      },
      {
        heading: 'Unpairing',
        body: 'Unpairing keeps the shared archive for both of you. You can delete your own photos from it in the app.',
      },
      {
        heading: 'Deleting your account',
        body: 'Delete your account in Settings at any time. Your profile, photos, notes, drawings, devices, invites and sign-in record are deleted. Your partner keeps their own photos, and your name is removed from their archive.',
      },
    ],
  },
  tr: {
    title: 'WeDaily Destek',
    intro:
      "WeDaily iki kişilik ortak bir fotoğraf duvarı. Her biriniz günde bir fotoğraf, kısa bir not ya da çizim paylaşır; partnerin bunu iPhone ana ekranındaki widget'ta görür. Sık sorulanların yanıtı aşağıda. Başka bir şey için bize yaz.",
    sections: [
      {
        heading: 'Partnerinle eşleşmek',
        body: 'Biriniz uygulamadan davet gönderir, diğeri kodla katılır. Davet 24 saat geçerlidir. Herkes aynı anda bir kişiyle eşleşebilir.',
      },
      {
        heading: 'Abonelik',
        body: 'Aboneliği bağı kuran kişi alır; tek abonelik ikinizi de kapsar. Kodla katılan partner hiç ödemez. Yıllık plan yeni abonelere 7 günlük ücretsiz denemeyle başlar. İstediğin an Apple Kimliği ayarlarından iptal edebilirsin: Ayarlar > adın > Abonelikler.',
      },
      {
        heading: 'Bağı koparmak',
        body: 'Bağı koparmak ortak arşivi ikinize de bırakır. Kendi fotoğraflarını uygulamadan arşivden silebilirsin.',
      },
      {
        heading: 'Hesabını silmek',
        body: "Hesabını istediğin an Ayarlar'dan silebilirsin. Profilin, fotoğrafların, notların, çizimlerin, cihaz kayıtların, davetlerin ve giriş kaydın silinir. Partnerin kendi fotoğraflarını tutar, adın onun arşivinden kaldırılır.",
      },
    ],
  },
}

// No country in the link, so Apple opens the visitor's own store and language.
const APP_STORE_URL = 'https://apps.apple.com/app/wedaily-couples-photo-widget/id6840971700'
const TIKTOK_URL = 'https://www.tiktok.com/@wedailyapp'

const ui = {
  en: { download: 'Download on the App Store', contact: 'Contact', links: 'Related pages', support: 'Support', privacy: 'Privacy Policy', terms: 'Terms of Use' },
  tr: { download: "App Store'dan indir", contact: 'İletişim', links: 'İlgili sayfalar', support: 'Destek', privacy: 'Gizlilik Politikası', terms: 'Kullanım Koşulları' },
} as const

const hrefs: Record<WedailyPageKind, string> = {
  support: '/wedaily',
  privacy: '/wedaily/privacy',
  terms: '/wedaily/terms',
}

// Styles for the copied policy markup (h1, p.updated, h2, p, ul, strong, a).
const legalStyles = [
  '[&_h1]:mb-3 [&_h1]:text-3xl [&_h1]:font-bold [&_h1]:text-white sm:[&_h1]:text-4xl',
  '[&_p]:mb-3 [&_p]:text-[15px] [&_p]:leading-7 [&_p]:text-slate-300',
  '[&_p.updated]:mb-6 [&_p.updated]:text-sm [&_p.updated]:text-slate-400',
  '[&_h2]:mt-9 [&_h2]:mb-2 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-white',
  '[&_ul]:mb-3 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5',
  '[&_li]:text-[15px] [&_li]:leading-7 [&_li]:text-slate-300 [&_li]:marker:text-slate-500',
  '[&_strong]:font-semibold [&_strong]:text-white',
  '[&_a]:text-blue-400 [&_a]:transition-colors [&_a:hover]:text-blue-300',
].join(' ')

export function WedailyPage({ kind }: { kind: WedailyPageKind }) {
  const { locale, path } = useLocale()
  const labels = ui[locale]
  const others = (Object.keys(hrefs) as WedailyPageKind[]).filter((k) => k !== kind)

  return (
    <div className='mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-20'>
      {kind === 'support' ? (
        <>
          <h1 className='mb-3 text-3xl font-bold text-white sm:text-4xl'>{support[locale].title}</h1>
          <p className='mb-6 text-base leading-7 text-slate-300'>{support[locale].intro}</p>
          <div className='mb-10 flex flex-wrap gap-3'>
            <a
              href={APP_STORE_URL}
              target='_blank'
              rel='noopener noreferrer'
              className='inline-flex items-center rounded-lg bg-blue-600 px-5 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-blue-500'
            >
              {labels.download} ↗
            </a>
            <a
              href={TIKTOK_URL}
              target='_blank'
              rel='noopener noreferrer'
              className='inline-flex items-center rounded-lg border border-slate-700 px-5 py-3 text-[15px] text-slate-200 transition-colors hover:border-slate-500 hover:text-white'
            >
              TikTok ↗
            </a>
          </div>
          <div className='space-y-5'>
            {support[locale].sections.map((section) => (
              <section
                key={section.heading}
                className='rounded-xl border border-slate-800 bg-slate-900/40 p-5 sm:p-6'
              >
                <h2 className='mb-2 text-lg font-semibold text-white'>{section.heading}</h2>
                <p className='text-sm leading-7 text-slate-300'>{section.body}</p>
              </section>
            ))}
          </div>
        </>
      ) : (
        <article
          lang={locale}
          className={legalStyles}
          dangerouslySetInnerHTML={{ __html: wedailyLegal[kind][locale] }}
        />
      )}

      <section className='mt-8 rounded-xl border border-slate-800 bg-slate-900/40 p-5 sm:p-6'>
        <h2 className='mb-2 text-lg font-semibold text-white'>{labels.contact}</h2>
        <a
          href={`mailto:${siteConfig.email}`}
          className='text-blue-400 transition-colors hover:text-blue-300'
        >
          {siteConfig.email}
        </a>
      </section>

      <section className='mt-10'>
        <h2 className='mb-3 text-xl font-semibold text-white'>{labels.links}</h2>
        <div className='flex flex-wrap gap-4 text-sm'>
          {others.map((k) => (
            <Link
              key={k}
              href={path(hrefs[k])}
              className='text-blue-400 transition-colors hover:text-blue-300'
            >
              {labels[k]}
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
