export interface LocaleString {
  en: string
  tr: string
}

export interface ProjectPlatformUrls {
  web?: string
  ios?: string
  android?: string
}

export interface ProjectImage {
  src: string
  width: number
  height: number
  caption: LocaleString
}

/** upcoming: in development and not released yet. */
export type ProjectStatus = 'live' | 'discontinued' | 'upcoming'

export interface Project {
  title: LocaleString
  description: LocaleString
  /** Page title before the " | Burak Altıntaş" suffix; falls back to the title. */
  seoTitle?: LocaleString
  /** Meta description; falls back to the description. */
  seoDescription?: LocaleString
  /** First public release (store release or launch), YYYY-MM-DD. */
  released?: string
  slug: string
  image: string
  /** Cover for the Turkish pages when it differs (e.g. a Turkish UI). */
  imageTr?: string
  platformUrls: ProjectPlatformUrls
  /** Platforms label when the links don't show it, e.g. apps not in the stores yet: "iOS, Android". */
  platforms?: string
  githubUrl: string
  /** The product's own TikTok account. */
  tiktokUrl?: string
  tech: string[]
  featured: boolean
  /** Small apps from when I was learning React, listed apart at the bottom. */
  early?: boolean
  /** Shown as a full-width card at the top of Selected Works. */
  spotlight: boolean
  order: number
  status: ProjectStatus
  gallery: ProjectImage[]
  /** Screenshots for the Turkish pages when they differ. */
  galleryTr?: ProjectImage[]
  content?: string
  contentTr?: string
}

/** What a project card needs, in one language: no case study text. */
export interface ProjectCardData {
  slug: string
  title: string
  description: string
  image: string
  platformUrls: ProjectPlatformUrls
  platforms?: string
  githubUrl: string
  tiktokUrl?: string
  tech: string[]
  status: ProjectStatus
  early?: boolean
}
