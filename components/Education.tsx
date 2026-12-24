import { education } from '@/lib/data'
import Reveal, { SectionTitle } from './Reveal'
import { SECTION } from '@/lib/ui'

export default function Education() {
  return (
    <section id="education" className={SECTION}>
      <SectionTitle index="05" eyebrow="Where I studied" title="Education" />
      <ul className="rounded-2xl card px-6">
        {education.map((e) => (
          <li key={e.title}>
            <Reveal>
              <div
                data-perch="sit"
                data-perch-x="right"
                className="grid grid-cols-[64px_1fr] items-center gap-6 py-6 md:grid-cols-[80px_1fr_auto] md:gap-8"
              >
                <span className="flex h-16 w-16 items-center justify-center rounded-xl card font-mono text-base font-medium text-fg-2 md:h-20 md:w-20">
                  {e.abbreviation}
                </span>
                <div className="flex flex-col gap-1">
                  <span className="text-[13px] text-fg-3">{e.level}</span>
                  <h3 className="font-display text-xl font-semibold tracking-[-0.02em] md:text-2xl">{e.title}</h3>
                  <p className="text-sm text-fg-2">{e.university}</p>
                </div>
                <span className="col-span-2 font-mono text-[13px] text-fg-3 tabular-nums md:col-span-1">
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
