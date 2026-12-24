import { education } from '@/lib/data'
import Reveal, { SectionTitle } from './Reveal'

export default function Education() {
  return (
    <section id="education" className="mx-auto max-w-[var(--page-width)] px-4 py-20 sm:px-6">
      <SectionTitle eyebrow="Where I studied" title="Education" />
      <ul className="border-y border-white/10">
        {education.map((e) => (
          <li key={e.title}>
            <Reveal>
              <div
                data-perch="sit"
                data-perch-x="right"
                className="group grid grid-cols-[4.5rem_1fr] items-center gap-4 py-6 sm:grid-cols-[6rem_1fr_auto] sm:gap-8"
              >
                <span className="flex h-16 w-16 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] font-mono text-lg font-bold text-[var(--action)] sm:h-20 sm:w-20 sm:text-xl">
                  {e.abbreviation}
                </span>
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[var(--foreground)]/50">{e.level}</span>
                  <h3 className="text-lg font-semibold sm:text-2xl">{e.title}</h3>
                  <p className="text-sm text-[var(--foreground)]/70">{e.university}</p>
                </div>
                <span className="col-span-2 text-sm tabular-nums text-[var(--foreground)]/60 sm:col-span-1 sm:text-base">
                  {e.start} – {e.end}
                </span>
              </div>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  )
}
