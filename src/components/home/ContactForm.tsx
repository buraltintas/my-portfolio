'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useLocale } from '@/i18n/useLocale'
import { siteConfig } from '@/data/site'

// Sends the message to the site's worker (/api/contact), which checks Cloudflare
// Turnstile and emails it. The Turnstile script loads only when the form comes near.
type Status = 'idle' | 'sending' | 'sent' | 'invalid' | 'captcha' | 'rate' | 'error'

declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, opts: Record<string, unknown>) => string
      reset: (id?: string) => void
    }
  }
}

const SCRIPT = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'

function loadTurnstile(): Promise<void> {
  if (window.turnstile) return Promise.resolve()
  const existing = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT}"]`)
  return new Promise((resolve, reject) => {
    const script = existing ?? Object.assign(document.createElement('script'), { src: SCRIPT, async: true })
    script.addEventListener('load', () => resolve())
    script.addEventListener('error', () => reject(new Error('turnstile')))
    if (!existing) document.head.appendChild(script)
  })
}

const field =
  'w-full rounded-lg border border-slate-700 bg-panel px-3.5 py-2.5 text-[16px] text-slate-100 placeholder:text-slate-500 focus:border-blue-400 focus:outline-none'

export function ContactForm() {
  const { locale, t } = useLocale()
  const formRef = useRef<HTMLFormElement>(null)
  const widgetRef = useRef<HTMLDivElement>(null)
  const widgetId = useRef<string>()
  const [token, setToken] = useState('')
  const [status, setStatus] = useState<Status>('idle')

  useEffect(() => {
    const form = formRef.current
    if (!form) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        loadTurnstile()
          .then(() => {
            if (!widgetRef.current || !window.turnstile || widgetId.current) return
            widgetId.current = window.turnstile.render(widgetRef.current, {
              sitekey: siteConfig.turnstileSiteKey,
              theme: 'dark',
              size: 'flexible',
              language: locale,
              callback: (value: string) => setToken(value),
              'expired-callback': () => setToken(''),
              'error-callback': () => setToken(''),
            })
          })
          .catch(() => setStatus('captcha'))
      },
      { rootMargin: '300px' }
    )
    observer.observe(form)
    return () => observer.disconnect()
  }, [locale])

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setStatus('sending')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          name: data.get('name'),
          email: data.get('email'),
          message: data.get('message'),
          website: data.get('website'),
          token,
          locale,
        }),
      })
      const out = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string }
      if (out.ok) {
        setStatus('sent')
        formRef.current?.reset()
      } else {
        setStatus(out.error === 'invalid' ? 'invalid' : out.error === 'captcha' ? 'captcha' : out.error === 'rate_limited' ? 'rate' : 'error')
      }
    } catch {
      setStatus('error')
    } finally {
      // A Turnstile token works once; get a fresh one for the next try.
      setToken('')
      window.turnstile?.reset(widgetId.current)
    }
  }

  const message = status === 'idle' || status === 'sending' ? '' : t(`contact.form.${status}` as const)

  return (
    <form ref={formRef} onSubmit={onSubmit} aria-label={t('contact.form.label')} className="flex flex-col gap-4" noValidate={false}>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5 text-[15px] text-slate-300">
          {t('contact.form.name')}
          <input name="name" required maxLength={100} autoComplete="name" className={field} />
        </label>
        <label className="flex flex-col gap-1.5 text-[15px] text-slate-300">
          {t('contact.form.email')}
          <input name="email" type="email" required maxLength={254} autoComplete="email" className={field} />
        </label>
      </div>
      <label className="flex flex-col gap-1.5 text-[15px] text-slate-300">
        {t('contact.form.message')}
        <textarea name="message" required minLength={10} maxLength={5000} rows={5} className={`${field} resize-y`} />
      </label>
      {/* People never see this field; bots fill it in. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div ref={widgetRef} className="min-h-[65px]" />
      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={status === 'sending' || !token}
          className="inline-flex min-h-11 items-center rounded-lg bg-blue-600 px-5 text-[15px] font-semibold text-white transition-colors hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {status === 'sending' ? t('contact.form.sending') : t('contact.form.send')}
        </button>
        <p role="status" aria-live="polite" className={status === 'sent' ? 'text-[15px] text-emerald-400' : 'text-[15px] text-amber-300'}>
          {message}
        </p>
      </div>
    </form>
  )
}
