// The site's Cloudflare Worker. Pages are static files from `out/` (served by the
// assets binding, with public/_redirects and public/_headers); only /api/* runs here.
import { EmailMessage } from 'cloudflare:email'

interface Env {
  ASSETS: Fetcher
  MAILER: SendEmail
  CONTACT_LIMIT: RateLimit
  CONTACT_FROM: string
  CONTACT_TO: string
  TURNSTILE_SECRET: string
}

const json = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers },
  })

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)
    if (url.pathname === '/api/contact') return contact(request, env, url)
    if (url.pathname.startsWith('/api/')) return json({ ok: false, error: 'not_found' }, 404)
    return env.ASSETS.fetch(request)
  },
}

const SITE_HOST = 'burak-altintas.com'
const LIMITS = { name: 100, email: 254, message: 5000, body: 20_000 }
const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/

async function contact(request: Request, env: Env, url: URL): Promise<Response> {
  if (request.method !== 'POST') return json({ ok: false, error: 'method_not_allowed' }, 405, { allow: 'POST' })

  // Only this site's own pages may post here. Netlify still serves visitors whose DNS
  // has not caught up yet and passes /api/* to workers.dev, so the site's host counts too.
  const origin = request.headers.get('origin')
  if (origin && ![url.host, SITE_HOST].includes(new URL(origin).host)) return json({ ok: false, error: 'forbidden' }, 403)

  const raw = await request.text()
  if (raw.length > LIMITS.body) return json({ ok: false, error: 'too_large' }, 413)
  let data: Record<string, unknown>
  try {
    data = JSON.parse(raw)
  } catch {
    return json({ ok: false, error: 'bad_json' }, 400)
  }

  const text = (key: string) => (typeof data[key] === 'string' ? (data[key] as string).trim() : '')
  const name = text('name').replace(/[\r\n]+/g, ' ')
  const email = text('email').replace(/[\r\n]+/g, '')
  const message = text('message')
  const token = text('token')
  const locale = text('locale') === 'tr' ? 'tr' : 'en'

  // A field people never see; bots fill it. Pretend it worked.
  if (text('website')) return json({ ok: true })

  const invalid = [
    (!name || name.length > LIMITS.name) && 'name',
    (!EMAIL_RE.test(email) || email.length > LIMITS.email) && 'email',
    (!message || message.length > LIMITS.message) && 'message',
  ].filter(Boolean)
  if (invalid.length) return json({ ok: false, error: 'invalid', fields: invalid }, 422)

  const ip = request.headers.get('cf-connecting-ip') ?? 'unknown'
  const { success } = await env.CONTACT_LIMIT.limit({ key: ip })
  if (!success) return json({ ok: false, error: 'rate_limited' }, 429)

  if (!(await turnstileOk(env.TURNSTILE_SECRET, token, ip))) return json({ ok: false, error: 'captcha' }, 403)

  const subject = `${locale === 'tr' ? 'Siteden mesaj' : 'Website message'}: ${name}`
  const body = [`Name: ${name}`, `Email: ${email}`, `Language: ${locale}`, '', message].join('\n')
  try {
    await env.MAILER.send(new EmailMessage(env.CONTACT_FROM, env.CONTACT_TO, mime({ from: env.CONTACT_FROM, to: env.CONTACT_TO, replyTo: email, replyName: name, subject, body })))
  } catch (err) {
    console.error('contact send failed', err)
    return json({ ok: false, error: 'send_failed' }, 502)
  }
  return json({ ok: true })
}

async function turnstileOk(secret: string, token: string, ip: string): Promise<boolean> {
  if (!secret || !token) return false
  const form = new FormData()
  form.append('secret', secret)
  form.append('response', token)
  form.append('remoteip', ip)
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form })
  const out = (await res.json()) as { success?: boolean }
  return out.success === true
}

// A plain-text email with UTF-8 headers and body, as Email Workers expects raw MIME.
function mime(m: { from: string; to: string; replyTo: string; replyName: string; subject: string; body: string }): string {
  const domain = m.from.split('@')[1]
  return [
    `From: ${word('Burak Altıntaş website')} <${m.from}>`,
    `To: <${m.to}>`,
    `Reply-To: ${word(m.replyName)} <${m.replyTo}>`,
    `Subject: ${word(m.subject)}`,
    `Message-ID: <${crypto.randomUUID()}@${domain}>`,
    `Date: ${new Date().toUTCString()}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    base64(m.body).replace(/.{76}/g, '$&\r\n'),
  ].join('\r\n')
}

const word = (s: string) => `=?UTF-8?B?${base64(s)}?=`

function base64(s: string): string {
  let bin = ''
  for (const byte of new TextEncoder().encode(s)) bin += String.fromCharCode(byte)
  return btoa(bin)
}
