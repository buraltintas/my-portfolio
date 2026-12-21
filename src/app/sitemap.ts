import { execFileSync } from 'node:child_process'
import { MetadataRoute } from 'next'
import { getAllProjects } from '@/lib/projects'
import { poseBuddyPages } from '@/data/poseBuddyPages'
import { ztickyPages } from '@/data/ztickyPages'
import { wedailyPages } from '@/data/wedailyPages'
import { locales } from '@/i18n/paths'
import { pageUrl } from '@/lib/seo'

export const dynamic = 'force-static'

// A shallow clone (as CI checkouts often are) knows only its last commit, so
// every page would look changed today. Then lastmod is left out.
const gitHistory = (() => {
  try {
    return execFileSync('git', ['rev-parse', '--is-shallow-repository'], { encoding: 'utf8' }).trim() === 'false'
  } catch {
    return false
  }
})()

// lastmod is the last commit that touched the files a page is built from.
// A build date on every URL would tell Google nothing, so when git can't
// say, there is no lastmod.
function lastChanged(files: string[]): Date | undefined {
  if (!gitHistory) return undefined
  try {
    const date = execFileSync('git', ['log', '-1', '--format=%cI', '--', ...files], { encoding: 'utf8' }).trim()
    return date ? new Date(date) : undefined
  } catch {
    return undefined
  }
}

// The home page shows the bio, the experience and every project card.
const sources: Record<string, string[]> = {
  '/': ['src/data/site.ts', 'src/data/experience.ts', 'src/data/skills.ts', 'src/data/education.ts', 'src/components/home', 'content/projects'],
  '/projects': ['src/views/ProjectsView.tsx', 'src/components/projects', 'content/projects'],
  '/writing': ['src/data/writing.ts', 'src/components/writing'],
}

function sourcesFor(path: string): string[] {
  if (sources[path]) return sources[path]
  if (path.startsWith('/zticky')) return ['src/data/ztickyPages.ts', 'src/components/zticky']
  if (path.startsWith('/wedaily')) return ['src/data/wedailyPages.ts', 'src/data/wedailyLegal.ts', 'src/components/wedaily']
  if (path.startsWith('/projects/pose-buddy/')) return ['src/data/poseBuddyPages.ts', 'src/components/pose-buddy']
  const slug = path.match(/^\/projects\/([^/]+)$/)?.[1]
  return slug ? [`content/projects/${slug}.mdx`] : []
}

// Every indexable page in both languages, each listing its counterpart.
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    '/',
    '/projects',
    '/writing',
    ...getAllProjects().map((p) => `/projects/${p.slug}`),
    ...[...Object.values(poseBuddyPages), ...Object.values(ztickyPages), ...Object.values(wedailyPages)]
      .filter((page) => page.index)
      .map((page) => page.path),
  ]

  return paths.flatMap((path) => {
    const files = sourcesFor(path)
    const lastModified = files.length > 0 ? lastChanged(files) : undefined
    return locales.map((locale) => ({
      url: pageUrl(locale, path),
      ...(lastModified ? { lastModified } : {}),
      alternates: {
        languages: {
          en: pageUrl('en', path),
          tr: pageUrl('tr', path),
          'x-default': pageUrl('en', path),
        },
      },
    }))
  })
}
