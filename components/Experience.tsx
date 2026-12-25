import Image from 'next/image'
import { ArrowUpRight } from 'lucide-react'
import { experience } from '@/lib/data'
import Reveal, { SectionTitle } from './Reveal'
import { SECTION } from '@/lib/ui'

const startYear = (date: string) => Number(date.match(/\d{4}/)?.[0] ?? 0)

export default function Experience() {
  const jobs = [...experience].sort((a, b) => startYear(b.date) - startYear(a.date))
  return (
    <section id="experience" className={SECTION}>
      <SectionTitle index="04" eyebrow="Where I've worked" title="Experience" />
      <ol className="flex flex-col">
        {jobs.map((job, i) => (
          <li key={job.company} className="group/row grid gap-6 border-t border-line py-10 md:grid-cols-[192px_1fr] md:gap-10">
            <Reveal>
              <time className="flex flex-col gap-3">
                <span className="font-mono text-[13px] text-fg-3">{job.date}</span>
                <span
                  data-perch="hang"
                  data-perch-x="left"
                  className="inline-block w-fit text-5xl font-medium leading-none tracking-[-0.03em] text-muted tabular-nums transition-colors duration-300 ease-out group-hover/row:text-fg data-[mascot-on]:text-fg md:text-7xl"
                >
                  {startYear(job.date)}
                </span>
              </time>
            </Reveal>
            <Reveal delay={0.05 + i * 0.05}>
              <article className="rounded-2xl card p-6 transition-colors duration-150 ease-out hover:border-line-strong">
                <div className="flex items-center gap-4">
                  {job.logo && (
                    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-line bg-raised">
                      <Image src={job.logo} alt={`${job.company} logo`} width={40} height={40} unoptimized />
                    </span>
                  )}
                  <div className="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <h3 className="font-display text-xl font-semibold tracking-[-0.02em]">{job.title}</h3>
                    <span className="text-sm text-fg-2">{job.company}</span>
                  </div>
                </div>
                <ul className="mt-4 flex flex-col gap-3">
                  {job.description.map((d) => (
                    <li key={d} className="flex gap-3 text-[15px] leading-6 text-fg-2">
                      <span aria-hidden className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-fg-3" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
                {job.link && (
                  <a
                    href={job.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-6 touch:mt-3 touch:min-h-11 inline-flex items-center gap-2 text-sm text-fg-2 transition-colors duration-150 ease-out hover:text-fg"
                  >
                    View certificate <ArrowUpRight size={16} strokeWidth={1.5} />
                  </a>
                )}
              </article>
            </Reveal>
          </li>
        ))}
      </ol>
    </section>
  )
}
