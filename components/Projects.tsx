import Image from 'next/image'
import { ArrowUpRight, Github } from 'lucide-react'
import { otherProjects, projects } from '@/lib/data'
import Reveal, { SectionTitle } from './Reveal'

function Chips({ items, max = 3 }: { items: string[]; max?: number }) {
  const shown = items.slice(0, max)
  const rest = items.length - shown.length
  return (
    <ul className="flex flex-wrap gap-2">
      {shown.map((t) => (
        <li key={t} className="rounded-sm bg-white/5 px-2 py-1 text-[11px] text-[var(--foreground)]/80">
          {t}
        </li>
      ))}
      {rest > 0 && (
        <li title={items.slice(max).join(', ')} className="rounded-sm bg-[var(--action)]/10 px-2 py-1 text-[11px] text-[var(--action)]">
          +{rest}
        </li>
      )}
    </ul>
  )
}

export default function Projects() {
  return (
    <section id="projects" className="mx-auto max-w-[var(--page-width)] px-4 py-20 sm:px-6 md:min-h-[130vh]">
      <SectionTitle eyebrow="What I've built" title="Projects" />

      <div className="grid gap-6 md:grid-cols-2">
        {projects.map((p, i) => (
          <Reveal key={p.id} delay={(i % 2) * 0.1}>
            <article
              data-perch="stand"
              className="group relative flex h-[30rem] flex-col overflow-hidden rounded-xl border border-white/10 bg-[#1d1b1a]/90 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-[var(--action)]/50 hover:shadow-[0_0_30px_-10px_var(--action)]"
            >
              <div className="relative h-56 shrink-0 overflow-hidden">
                <Image
                  src={p.image}
                  alt={`${p.title} preview`}
                  fill
                  sizes="(min-width: 768px) 600px, 100vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[var(--background)] via-transparent to-transparent" />
                <span className="absolute left-4 top-4 rounded-sm bg-[var(--background)]/80 px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-[var(--action)] backdrop-blur">
                  Personal
                </span>
              </div>
              <div className="flex flex-1 flex-col gap-3 p-5">
                <h3 className="text-xl font-semibold">{p.title}</h3>
                <p className="line-clamp-4 text-sm leading-relaxed text-[var(--foreground)]/70">{p.description.trim()}</p>
                <div className="mt-auto flex items-end justify-between gap-4">
                  <Chips items={p.technologies} />
                  <div className="flex shrink-0 gap-3">
                    {p.githubUrl && (
                      <a href={p.githubUrl} target="_blank" rel="noopener noreferrer" aria-label={`${p.title} on GitHub`} className="text-[var(--foreground)]/70 transition-colors hover:text-[var(--action)]">
                        <Github size={20} />
                      </a>
                    )}
                    {p.liveUrl && (
                      <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" aria-label={`Open ${p.title}`} className="text-[var(--foreground)]/70 transition-colors hover:text-[var(--action)]">
                        <ArrowUpRight size={22} />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </article>
          </Reveal>
        ))}
      </div>

      <Reveal className="mt-16 rounded-xl bg-[var(--background)]/80 backdrop-blur-md">
        <h3 className="mb-6 text-2xl font-semibold">
          <span data-perch="stand" className="inline-block">Other noteworthy projects</span>
        </h3>
        <ul className="divide-y divide-white/10 border-y border-white/10">
          {otherProjects.map((p) => (
            <li key={p.id}>
              <a
                href={p.liveUrl ?? p.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group grid gap-3 py-5 sm:grid-cols-[1fr_auto] sm:items-center"
              >
                <div>
                  <div className="flex items-center gap-2 text-lg font-medium transition-colors group-hover:text-[var(--action)]">
                    {p.title}
                    <ArrowUpRight size={18} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </div>
                  <p className="mt-1 max-w-2xl text-sm text-[var(--foreground)]/60">{p.description}</p>
                </div>
                <Chips items={p.technologies} max={3} />
              </a>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  )
}
