'use client'

import { useLocale } from '@/i18n/useLocale'
import { ProjectGrid } from '@/components/projects/ProjectGrid'
import type { ProjectCardData } from '@/types'

interface ProjectsPageContentProps {
  projects: ProjectCardData[]
}

export function ProjectsPageContent({ projects }: ProjectsPageContentProps) {
  const { t } = useLocale()
  const main = projects.filter((p) => !p.early)
  const early = projects.filter((p) => p.early)

  return (
    <div className="shell flex flex-col gap-10 pb-[clamp(56px,8vw,88px)] pt-[clamp(40px,6vw,72px)]">
      <div className="flex flex-col gap-2">
        <h1 className="text-[clamp(34px,5vw,48px)] font-bold leading-[1.08] tracking-[-0.02em] text-slate-50">
          {t('projects.title')}
        </h1>
        <p className="max-w-[680px] text-lg text-slate-400">{t('projects.intro')}</p>
      </div>
      <ProjectGrid projects={main} />
      {early.length > 0 && (
        <section className="flex flex-col gap-6 border-t border-slate-800 pt-10" aria-labelledby="early-projects">
          <div className="flex flex-col gap-2">
            <h2 id="early-projects" className="text-[clamp(24px,2.8vw,28px)] font-bold leading-tight text-slate-50">
              {t('projects.early')}
            </h2>
            <p className="text-base text-slate-400">{t('projects.earlyIntro')}</p>
          </div>
          <ProjectGrid projects={early} headingLevel={3} />
        </section>
      )}
    </div>
  )
}
