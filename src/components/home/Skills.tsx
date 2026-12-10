'use client'

import { useLocale } from '@/i18n/useLocale'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { coreSkills, skillCategories } from '@/data/skills'

// The core skills stay in view; the full list by category opens on demand.
export function Skills() {
  const { t, locale } = useLocale()

  return (
    <section className="shell flex flex-col gap-8 pt-[clamp(72px,10vw,120px)]" aria-labelledby="skills">
      <SectionHeading title={t('skills.title')} id="skills" />
      <ul className="flex flex-wrap gap-2.5">
        {coreSkills.map((skill) => (
          <li
            key={skill}
            className="rounded-md border border-slate-700 px-3 py-1.5 font-mono text-[14px] text-slate-200"
          >
            {skill}
          </li>
        ))}
      </ul>
      <details className="group">
        <summary className="cursor-pointer text-base font-medium text-slate-300 underline decoration-slate-600 underline-offset-4 hover:text-white">
          {t('skills.all')}
        </summary>
        <div className="grid gap-x-10 gap-y-7 pt-6 sm:grid-cols-2 lg:grid-cols-3">
          {skillCategories.map((category) => (
            <div key={category.title.en} className="flex flex-col gap-2.5 border-t border-slate-800 pt-3.5">
              <h3 className="text-base font-semibold text-slate-50">{category.title[locale]}</h3>
              <p className="font-mono text-[13.5px] leading-[1.75] text-slate-300">{category.skills.join(', ')}</p>
            </div>
          ))}
        </div>
      </details>
    </section>
  )
}
