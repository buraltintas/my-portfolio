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
  // Letters to Mars, shared with the mars-site worker, which shows them on its Yeşil Vadi page.
  MARS_LETTERS?: D1Database
}

const json = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers },
  })

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)
    if (url.pathname === '/api/contact') {
      const origin = request.headers.get('origin') ?? ''
      const cors: Record<string, string> = CROSS_ORIGINS.includes(origin)
        ? { 'access-control-allow-origin': origin, 'access-control-allow-methods': 'POST', 'access-control-allow-headers': 'content-type', 'access-control-max-age': '86400', vary: 'origin' }
        : {}
      if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors })
      const res = await contact(request, env, url)
      for (const [k, v] of Object.entries(cors)) res.headers.set(k, v)
      return res
    }
    if (url.pathname.startsWith('/api/')) return json({ ok: false, error: 'not_found' }, 404)
    return env.ASSETS.fetch(request)
  },
}

const SITE_HOST = 'burak-altintas.com'
// Other sites of Burak's that post to this API from the browser.
const CROSS_ORIGINS = ['https://mars.burak-altintas.com']
// Where a message came from, shown in the email so Burak can tell them apart.
const SOURCES = {
  portfolio: { site: 'burak-altintas.com', subject: { en: 'Website message', tr: 'Siteden mesaj' } },
  mars: { site: 'mars.burak-altintas.com', subject: { en: "Mars'a mektup", tr: "Mars'a mektup" } },
} as const
const LIMITS = { name: 100, email: 254, message: 5000, body: 20_000 }
const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/

async function contact(request: Request, env: Env, url: URL): Promise<Response> {
  if (request.method !== 'POST') return json({ ok: false, error: 'method_not_allowed' }, 405, { allow: 'POST' })

  // Only this site's own pages may post here. Netlify still serves visitors whose DNS
  // has not caught up yet and passes /api/* to workers.dev, so the site's host counts too.
  const origin = request.headers.get('origin')
  if (origin && ![url.host, SITE_HOST].includes(new URL(origin).host) && !CROSS_ORIGINS.includes(origin)) return json({ ok: false, error: 'forbidden' }, 403)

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
  const source = text('source') === 'mars' ? 'mars' : 'portfolio'

  // A field people never see; bots fill it. Pretend it worked.
  if (text('website')) return json({ ok: true })

  const invalid = [
    (!name || name.length > LIMITS.name) && 'name',
    // A letter to Mars may come without an email address; a message to Burak may not.
    ((email || source === 'portfolio') && (!EMAIL_RE.test(email) || email.length > LIMITS.email)) && 'email',
    (!message || message.length > LIMITS.message) && 'message',
  ].filter(Boolean)
  if (invalid.length) return json({ ok: false, error: 'invalid', fields: invalid }, 422)

  const ip = request.headers.get('cf-connecting-ip') ?? 'unknown'
  const { success } = await env.CONTACT_LIMIT.limit({ key: ip })
  if (!success) return json({ ok: false, error: 'rate_limited' }, 429)

  if (!(await turnstileOk(env.TURNSTILE_SECRET, token, ip))) return json({ ok: false, error: 'captcha' }, 403)

  // A letter to Mars goes on the wall of his site at once; the email carries a link to
  // take it down again.
  const letter = source === 'mars' ? await saveLetter(env, name, message) : null

  const from = SOURCES[source]
  const subject = `${from.subject[locale]}: ${name}`
  const wall = letter
    ? ['', `Yeşil Vadi'de: https://${from.site}/yesil-vadi#m-${letter.id}`, `Duvardan kaldırmak için: https://${from.site}/mektup-kaldir?id=${letter.id}&key=${letter.key}`]
    : []
  const body = [`Name: ${name}`, `Email: ${email || '-'}`, `Source: ${from.site}`, `Language: ${locale}`, '', message, '', '--', `Sent from the form on ${from.site}`, ...wall].join('\n')
  try {
    await env.MAILER.send(new EmailMessage(env.CONTACT_FROM, env.CONTACT_TO, mime({ from: env.CONTACT_FROM, to: env.CONTACT_TO, replyTo: email || undefined, replyName: name, subject, body })))
  } catch (err) {
    console.error('contact send failed', err)
    // The sender will try again, so the first copy must not stay on the wall.
    if (letter) await env.MARS_LETTERS?.prepare('DELETE FROM letters WHERE id = ?').bind(letter.id).run()
    return json({ ok: false, error: 'send_failed' }, 502)
  }
  return json(letter ? { ok: true, letter: letter.id } : { ok: true })
}

// Keeps the name and the text only. If the database fails, the letter still reaches
// Burak by email; it just isn't on the wall.
async function saveLetter(env: Env, name: string, message: string): Promise<{ id: string; key: string } | null> {
  if (!env.MARS_LETTERS) return null
  const id = crypto.randomUUID()
  const key = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('')
  try {
    await env.MARS_LETTERS.prepare('INSERT INTO letters (id, name, message, created_at, remove_key) VALUES (?, ?, ?, ?, ?)')
      .bind(id, name, message, new Date().toISOString(), key)
      .run()
    return { id, key }
  } catch (err) {
    console.error('letter save failed', err)
    return null
  }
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

// A plain-text email with UTF-8 headers and a quoted-printable body, as Email Workers
// expects raw MIME. Quoted-printable keeps the text readable to spam filters, unlike base64.
function mime(m: { from: string; to: string; replyTo?: string; replyName: string; subject: string; body: string }): string {
  const domain = m.from.split('@')[1]
  return [
    `From: ${word('Burak Altıntaş website')} <${m.from}>`,
    `To: <${m.to}>`,
    ...(m.replyTo ? [`Reply-To: ${word(m.replyName)} <${m.replyTo}>`] : []),
    `Subject: ${word(m.subject)}`,
    `Message-ID: <${crypto.randomUUID()}@${domain}>`,
    `Date: ${new Date().toUTCString()}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: quoted-printable',
    '',
    quotedPrintable(m.body),
  ].join('\r\n')
}

// RFC 2045: lines of at most 76 characters, "=XX" for bytes outside printable ASCII,
// for "=" itself, and for a space or tab at the end of a line.
function quotedPrintable(text: string): string {
  const encoder = new TextEncoder()
  return text
    .split(/\r?\n/)
    .map((line) => {
      const bytes = encoder.encode(line)
      let out = ''
      let width = 0
      bytes.forEach((b, i) => {
        const atEnd = i === bytes.length - 1
        const literal = (b >= 33 && b <= 126 && b !== 61) || ((b === 32 || b === 9) && !atEnd)
        const piece = literal ? String.fromCharCode(b) : `=${b.toString(16).toUpperCase().padStart(2, '0')}`
        if (width + piece.length > 75) {
          out += '=\r\n'
          width = 0
        }
        out += piece
        width += piece.length
      })
      return out
    })
    .join('\r\n')
}

const word = (s: string) => `=?UTF-8?B?${base64(s)}?=`

function base64(s: string): string {
  let bin = ''
  for (const byte of new TextEncoder().encode(s)) bin += String.fromCharCode(byte)
  return btoa(bin)
}
