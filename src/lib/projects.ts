import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import type { Locale } from '@/i18n/types'
import type { Project, ProjectCardData } from '@/types'
import { siteOgImage } from '@/lib/seo'

const projectsDirectory = path.join(process.cwd(), 'content/projects')

function splitProjectContent(content: string) {
  const lines = content.split('\n')
  const contentTrIndex = lines.findIndex((line) => line.trim() === 'contentTr: |')

  if (contentTrIndex === -1) {
    return { englishContent: content.trim() || undefined, turkishContent: undefined }
  }

  const turkishLines: string[] = []
  let endIndex = contentTrIndex + 1

  while (endIndex < lines.length) {
    const line = lines[endIndex]
    if (line.startsWith('  ') || line.trim() === '') {
      turkishLines.push(line.startsWith('  ') ? line.slice(2) : '')
      endIndex += 1
      continue
    }
    break
  }

  const englishLines = [...lines.slice(0, contentTrIndex), ...lines.slice(endIndex)]

  return {
    englishContent: englishLines.join('\n').trim() || undefined,
    turkishContent: turkishLines.join('\n').trim() || undefined,
  }
}

function getPlatformUrls(data: Record<string, unknown>) {
  const platformUrls = data.platformUrls
  if (platformUrls && typeof platformUrls === 'object' && !Array.isArray(platformUrls)) {
    return platformUrls as Project['platformUrls']
  }

  const liveUrl = typeof data.liveUrl === 'string' ? data.liveUrl : ''
  if (!liveUrl) {
    return {}
  }

  if (liveUrl.includes('apps.apple.com')) {
    return { ios: liveUrl }
  }

  if (liveUrl.includes('play.google.com')) {
    return { android: liveUrl }
  }

  return { web: liveUrl }
}

// Case studies are injected as HTML, so Markdown would show up as literal
// "## Overview" text. Fail the build instead.
function assertHtml(fileName: string, language: string, body: string | undefined) {
  if (body && /^\s*(#{1,6}\s|[-*]\s+\S)/m.test(body)) {
    throw new Error(`${fileName}: the ${language} case study is Markdown; write it as HTML.`)
  }
}

let cache: Project[] | undefined

export function getAllProjects(): Project[] {
  // Parsed once per build; in development every request re-reads the files.
  if (cache && process.env.NODE_ENV === 'production') return cache
  const fileNames = fs.readdirSync(projectsDirectory)
  const projects = fileNames
    .filter((name) => name.endsWith('.mdx') && !name.startsWith('._'))
    .map((fileName) => {
      const filePath = path.join(projectsDirectory, fileName)
      const fileContents = fs.readFileSync(filePath, 'utf8')
      const { data, content: body } = matter(fileContents)
      const splitContent = splitProjectContent(body)

      const content = splitContent.englishContent
      const contentTr =
        typeof data.contentTr === 'string' ? data.contentTr.trim() || undefined : splitContent.turkishContent
      assertHtml(fileName, 'English', content)
      assertHtml(fileName, 'Turkish', contentTr)

      return {
        title: data.title,
        description: data.description,
        seoTitle: data.seoTitle,
        seoDescription: data.seoDescription,
        released: data.released instanceof Date ? data.released.toISOString().slice(0, 10) : data.released,
        slug: data.slug,
        image: data.image,
        imageTr: data.imageTr,
        platformUrls: getPlatformUrls(data),
        ...(typeof data.platforms === 'string' && data.platforms ? { platforms: data.platforms } : {}),
        githubUrl: data.githubUrl || '',
        ...(typeof data.tiktokUrl === 'string' && data.tiktokUrl ? { tiktokUrl: data.tiktokUrl } : {}),
        tech: data.tech || [],
        featured: data.featured || false,
        ...(data.early === true ? { early: true } : {}),
        spotlight: data.spotlight === true,
        order: data.order || 99,
        status: data.status === 'discontinued' || data.status === 'upcoming' ? data.status : 'live',
        gallery: Array.isArray(data.gallery) ? data.gallery : [],
        galleryTr: Array.isArray(data.galleryTr) ? data.galleryTr : undefined,
        content,
        contentTr,
      } as Project
    })
    .sort((a, b) => a.order - b.order)

  cache = projects
  return projects
}

export function getProject(slug: string): Project | undefined {
  const projects = getAllProjects()
  return projects.find((p) => p.slug === slug)
}

export function getFeaturedProjects(): Project[] {
  return getAllProjects().filter((p) => p.featured)
}

/** The project with the cover and screenshots for one language. */
export function localizeMedia(project: Project, locale: Locale): Project {
  if (locale !== 'tr') return project
  return { ...project, image: project.imageTr ?? project.image, gallery: project.galleryTr ?? project.gallery }
}

export function toCard(project: Project, locale: Locale): ProjectCardData {
  return {
    slug: project.slug,
    title: project.title[locale],
    description: project.description[locale],
    image: localizeMedia(project, locale).image,
    platformUrls: project.platformUrls,
    ...(project.platforms ? { platforms: project.platforms } : {}),
    githubUrl: project.githubUrl,
    ...(project.tiktokUrl ? { tiktokUrl: project.tiktokUrl } : {}),
    tech: project.tech,
    status: project.status,
    ...(project.early ? { early: true } : {}),
  }
}

/** The 1200×630 share image made for a cover, or the site image. */
export function projectOgImage(project: Project, locale: Locale): string {
  const match = /^\/images\/projects\/([^/]+)\.\w+$/.exec(project.image)
  const og = match && `/images/projects/og/${match[1]}.jpg`
  return og && fs.existsSync(path.join(process.cwd(), 'public', og)) ? og : siteOgImage(locale)
}

/** Up to `count` other projects sharing the most tech; live ones always come first. */
export function relatedProjects(project: Project, count = 3): Project[] {
  const tech = new Set(project.tech.map((t) => t.toLowerCase()))
  const live = (p: Project) => (p.status === 'live' ? 1 : 0)
  return getAllProjects()
    .filter((p) => p.slug !== project.slug)
    .map((p) => ({
      p,
      score: p.tech.filter((t) => tech.has(t.toLowerCase())).length * 2 + (p.featured ? 1 : 0),
    }))
    .sort((a, b) => live(b.p) - live(a.p) || b.score - a.score || a.p.order - b.p.order)
    .slice(0, count)
    .map(({ p }) => p)
}
