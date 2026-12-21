// Tells IndexNow (Bing, Yandex, Seznam, Naver) which pages changed. Run after
// a deploy that changes content, naming the changed paths:
//   node scripts/indexnow.mjs /projects/banker /tr/projects/banker
// With no paths it sends every page in the live sitemap.
import { readdirSync } from 'node:fs'

const site = 'https://burak-altintas.com'
// The key is the name of the key file in public/ (also siteConfig.indexNowKey).
const keyFile = readdirSync(new URL('../public/', import.meta.url)).find((f) => /^[0-9a-f]{32}\.txt$/.test(f))
if (!keyFile) throw new Error('No IndexNow key file in public/')
const key = keyFile.slice(0, -4)

const sitemapRes = await fetch(`${site}/sitemap.xml`)
if (!sitemapRes.ok) throw new Error(`Sitemap: ${sitemapRes.status}`)
const listed = [...(await sitemapRes.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
if (listed.length === 0) throw new Error('Sitemap has no URLs')
const asked = process.argv.slice(2).map((path) => (path === '/' ? site : `${site}${path}`))
const unknown = asked.filter((url) => !listed.includes(url))
if (unknown.length > 0) throw new Error(`Not in the sitemap: ${unknown.join(', ')}`)
const urlList = asked.length > 0 ? asked : listed

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(site).host, key, keyLocation: `${site}/${keyFile}`, urlList }),
})
console.log(`IndexNow: ${res.status} ${res.statusText} for ${urlList.length} URLs`)
if (!res.ok) {
  console.error(await res.text())
  process.exitCode = 1
}
