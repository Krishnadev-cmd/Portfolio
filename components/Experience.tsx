import { ArrowUpRight } from 'lucide-react'
import { experience } from '@/lib/data'
import Reveal, { SectionTitle } from './Reveal'

const startYear = (date: string) => Number(date.match(/\d{4}/)?.[0] ?? 0)

export default function Experience() {
  const jobs = [...experience].sort((a, b) => startYear(b.date) - startYear(a.date))
  return (
    <section id="experience" className="mx-auto max-w-[var(--page-width)] px-4 py-20 sm:px-6">
      <SectionTitle eyebrow="Where I've worked" title="Experience" />
      <ol className="flex flex-col">
        {jobs.map((job, i) => (
          <li key={job.company} className="group/row grid gap-4 border-t border-white/10 py-10 sm:grid-cols-[12rem_1fr] sm:gap-10">
            <Reveal>
              <time className="flex flex-col">
                <span className="mb-3 text-xs uppercase tracking-wider text-[var(--foreground)]/50">{job.date}</span>
                <span
                  data-perch="hang"
                  data-perch-x="left"
                  className="inline-block w-fit text-5xl font-bold leading-none tracking-tight text-[var(--muted)] tabular-nums transition-colors duration-500 group-hover/row:text-[var(--foreground)] data-[mascot-on]:text-[var(--foreground)] sm:text-7xl"
                >
                  {startYear(job.date)}
                </span>
              </time>
            </Reveal>
            <Reveal delay={0.1 + i * 0.05}>
              <article className="rounded-xl border border-white/10 bg-white/[0.03] p-6 transition-colors duration-300 hover:border-[var(--action)]/40">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-xl font-semibold">{job.title}</h3>
                  <span className="text-sm font-medium text-[var(--action)]">{job.company}</span>
                </div>
                <ul className="mt-4 flex flex-col gap-2">
                  {job.description.map((d) => (
                    <li key={d} className="flex gap-3 text-sm leading-relaxed text-[var(--foreground)]/75">
                      <span aria-hidden className="mt-0.5 text-[var(--action)]">▹</span>
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
                {job.link && (
                  <a
                    href={job.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 inline-flex items-center gap-1 text-sm text-[var(--foreground)]/70 transition-colors hover:text-[var(--action)]"
                  >
                    View certificate <ArrowUpRight size={16} />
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
