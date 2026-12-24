import { impact, personalInfo } from '@/lib/data'
import Reveal, { SectionTitle } from './Reveal'
import { SECTION } from '@/lib/ui'

export default function Impact() {
  return (
    <section id="impact" className={SECTION}>
      <SectionTitle index="03" eyebrow="About me" title="Impact in numbers" />
      <Reveal>
        <p className="mb-10 max-w-2xl rounded-2xl card p-6 text-base leading-7 text-fg-2">{personalInfo.bio}</p>
      </Reveal>
      <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {impact.map((stat, i) => (
          <li key={stat.label} className="flex">
            <Reveal delay={i * 0.05} className="flex w-full flex-col gap-2 rounded-2xl card p-6">
              <span className="text-[13px] text-fg-3">{stat.label}</span>
              <span className="font-display text-4xl font-semibold leading-none tracking-[-0.03em] text-action tabular-nums">{stat.value}</span>
              <span className="font-mono text-xs text-fg-3">{stat.company}</span>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  )
}
