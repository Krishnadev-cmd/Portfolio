'use client'
import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { ArrowUpRight, Github, X } from 'lucide-react'
import { otherProjects, projects, type Project } from '@/lib/data'
import Reveal, { SectionTitle } from './Reveal'
import { BTN_ICON, BTN_PRIMARY, BTN_SECONDARY, SECTION } from '@/lib/ui'

function Chips({ items, max = 3 }: { items: string[]; max?: number }) {
  const shown = items.slice(0, max)
  const rest = items.length - shown.length
  return (
    <ul className="flex flex-wrap gap-2">
      {shown.map((t) => (
        <li key={t} className="rounded-md border border-line bg-raised px-2 py-1 font-mono text-xs text-fg-2">
          {t}
        </li>
      ))}
      {rest > 0 && (
        <li title={items.slice(max).join(', ')} className="px-1 py-1 font-mono text-xs text-fg-3">
          +{rest}
        </li>
      )}
    </ul>
  )
}

/** Loops silently while on screen, and stays on its poster for visitors who prefer reduced motion. */
function Preview({ project, sizes }: { project: Project; sizes: string }) {
  const ref = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const v = ref.current
    if (!v || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) v.play().catch(() => {})
        else v.pause()
      },
      { threshold: 0.25 }
    )
    io.observe(v)
    return () => io.disconnect()
  }, [])

  if (!project.video) {
    return <Image src={project.image} alt="" fill sizes={sizes} className="object-cover object-top" />
  }
  return (
    <video
      ref={ref}
      src={project.video}
      poster={project.poster}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden
      className="absolute inset-0 h-full w-full object-cover object-top"
    />
  )
}

function ProjectDialog({ project, onClose }: { project: Project; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const d = ref.current
    if (!d) return
    const opener = document.activeElement as HTMLElement | null
    d.showModal()
    const root = document.documentElement
    const prev = root.style.overflow
    root.style.overflow = 'hidden'
    return () => {
      root.style.overflow = prev
      d.close()
      opener?.focus({ preventScroll: true })
    }
  }, [])

  return (
    <dialog
      ref={ref}
      aria-labelledby="project-title"
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="project-dialog m-auto max-h-[88dvh] w-[calc(100%-32px)] max-w-3xl overflow-y-auto overscroll-contain rounded-2xl card p-0 text-fg"
    >
      <div className="flex flex-col gap-6 p-4 md:p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="font-pixel text-base text-action">{project.kind}</p>
            <h3 id="project-title" className="font-display text-2xl font-semibold tracking-[-0.02em] md:text-3xl">
              {project.title}
            </h3>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className={`${BTN_ICON} shrink-0`}>
            <X size={18} strokeWidth={1.5} />
          </button>
        </div>

        <div className="relative aspect-[16/10] overflow-hidden rounded-lg border border-line bg-deep">
          {project.video ? (
            <video
              src={project.video}
              poster={project.poster}
              controls
              muted
              loop
              playsInline
              aria-label={`Screen recording of ${project.title}`}
              className="h-full w-full"
              ref={(v) => {
                if (v && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) v.play().catch(() => {})
              }}
            />
          ) : (
            <Image src={project.image} alt={`${project.title} preview`} fill sizes="768px" className="object-contain" />
          )}
        </div>

        <p className="text-base leading-7 text-fg-2 first-letter:uppercase">{project.description.trim()}</p>
        <Chips items={project.technologies} max={99} />

        <div className="flex flex-wrap gap-3">
          {project.liveUrl && (
            <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className={BTN_PRIMARY}>
              Visit site <ArrowUpRight size={16} strokeWidth={2} />
            </a>
          )}
          {project.githubUrl && (
            <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className={BTN_SECONDARY}>
              <Github size={16} strokeWidth={1.5} /> Source code
            </a>
          )}
        </div>
      </div>
    </dialog>
  )
}

export default function Projects() {
  const [open, setOpen] = useState<Project | null>(null)

  return (
    <section id="projects" className={`${SECTION} md:min-h-[130vh]`}>
      <SectionTitle index="02" eyebrow="What I've built" title="Projects" />

      {/* open space: the cat drums on the 3D keyboard here before the cards scroll over it */}
      <div aria-hidden className="h-[38vh] md:h-[46vh]" />

      <div className="grid gap-6 md:grid-cols-2">
        {projects.map((p, i) => (
          <Reveal key={p.id} delay={(i % 2) * 0.05}>
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={() => setOpen(p)}
              className="group flex w-full cursor-pointer flex-col overflow-hidden rounded-2xl card text-left transition-colors duration-150 ease-out hover:border-line-strong"
            >
              <span className="block w-full overflow-hidden px-5 pt-5 md:px-8 md:pt-8" style={{ backgroundColor: p.tone }}>
                <span className="block overflow-hidden rounded-t-lg border border-b-0 border-line-strong bg-deep">
                  <span className="flex h-6 items-center gap-1 border-b border-line bg-raised px-3">
                    {[0, 1, 2].map((d) => (
                      <span key={d} className="h-1.5 w-1.5 bg-muted" />
                    ))}
                  </span>
                  <span className="relative block aspect-[16/9]">
                    <Preview project={p} sizes="(min-width: 768px) 560px, 100vw" />
                  </span>
                </span>
              </span>
              <span className="flex w-full items-center justify-between gap-4 p-5 md:px-8">
                <span className="min-w-0">
                  <span className="block font-display text-xl font-semibold tracking-[-0.02em]">{p.title}</span>
                  <span className="mt-1 block text-sm text-fg-2">{p.kind}</span>
                </span>
                <span className="flex shrink-0 items-center gap-1.5 text-sm text-fg-3 transition-colors duration-150 ease-out group-hover:text-action">
                  Details <ArrowUpRight size={16} strokeWidth={1.5} />
                </span>
              </span>
            </button>
          </Reveal>
        ))}
      </div>

      {open && <ProjectDialog project={open} onClose={() => setOpen(null)} />}

      <Reveal className="mt-16 rounded-2xl bg-background/90 backdrop-blur-md">
        <h3 className="mb-6 font-display text-2xl font-semibold tracking-[-0.02em]">
          Other projects
        </h3>
        <ul className="border-y border-line">
          {otherProjects.map((p) => (
            <li key={p.id} className="border-b border-line last:border-b-0">
              <a
                href={p.liveUrl ?? p.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group grid gap-3 py-6 md:grid-cols-[1fr_auto] md:items-center md:gap-8"
              >
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2 text-lg font-medium transition-colors duration-150 ease-out group-hover:text-action">
                    {p.title}
                    <ArrowUpRight size={16} strokeWidth={1.5} className="text-fg-3" />
                  </div>
                  <p className="max-w-2xl text-[15px] leading-6 text-fg-2">{p.description}</p>
                </div>
                <Chips items={p.technologies} />
              </a>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  )
}
