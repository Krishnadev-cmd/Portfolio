import { impact, personalInfo } from '@/lib/data'
import Reveal from './Reveal'

export default function Impact() {
  return (
    <section id="impact" className="mx-auto max-w-[var(--page-width)] px-4 py-20 sm:px-6">
      <Reveal className="mb-10 flex flex-col items-center gap-4 sm:items-start">
        <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[var(--action)] sm:text-sm">About me</span>
        <h2 className="text-center text-3xl font-bold sm:text-left sm:text-4xl">
          <span data-perch="stand" className="inline-block">Impact in numbers</span>
        </h2>
        <p className="max-w-3xl text-center text-sm leading-relaxed text-[var(--foreground)]/70 sm:text-left sm:text-base">
          {personalInfo.bio}
        </p>
      </Reveal>
      <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {impact.map((stat, i) => (
          <li key={stat.label} className="flex">
            <Reveal delay={i * 0.1} className="flex w-full flex-col items-center rounded-xl border border-white/10 bg-white/[0.04] p-4 text-center transition-colors hover:border-[var(--action)]/40 sm:p-6">
              <span className="min-h-4 text-xs font-semibold uppercase tracking-wide text-[var(--foreground)]/40">{stat.company}</span>
              <span className="mt-2 text-4xl font-bold text-[var(--action)] sm:text-5xl">{stat.value}</span>
              <span className="mt-2 text-xs text-[var(--foreground)]/70 sm:text-sm">{stat.label}</span>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  )
}
