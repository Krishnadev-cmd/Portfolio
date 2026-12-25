'use client'
import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Volume2, VolumeX } from 'lucide-react'
import { skillGroups, techStack } from '@/lib/data'
import { ENTER_INFO, SELECT_EVENT, SPACE_INFO, devicon, type KeySelect } from '@/lib/keyboard'
import Reveal, { SectionTitle } from './Reveal'
import { SECTION } from '@/lib/ui'

type Info = { name: string; desc: string; color: string; icon?: string; short?: string; invert?: boolean }

/** The 3D keyboard itself lives in <KeyboardScene />, fixed behind the page. This section is the stage for it. */
export default function TechStack() {
  const [info, setInfo] = useState<Info | null>(null)
  const [muted, setMuted] = useState(false)

  useEffect(() => {
    setMuted(window.localStorage.getItem('keyboard-muted') === '1')
    const onSelect = (e: Event) => {
      const sel = (e as CustomEvent<KeySelect>).detail
      if (sel.kind === 'skill') setInfo(techStack[sel.index] as Info)
      else if (sel.kind === 'space') setInfo(SPACE_INFO)
      else if (sel.kind === 'enter') setInfo(ENTER_INFO)
      else setInfo(null)
    }
    window.addEventListener(SELECT_EVENT, onSelect)
    return () => window.removeEventListener(SELECT_EVENT, onSelect)
  }, [])

  const toggleMute = () =>
    setMuted((m) => {
      window.localStorage.setItem('keyboard-muted', m ? '0' : '1')
      return !m
    })

  return (
    <section id="skills" className={`${SECTION} relative flex flex-col`}>
      <SectionTitle index="01" eyebrow="Tools I build with" title="Tech Stack" />

      {/* the stage: the info panel stays put while the keyboard is on screen */}
      <div className="min-h-[190vh]">
      <div className="sticky top-24 short:top-[72px] z-20 mx-auto w-full max-w-xl">
        <div
          id="skill-panel"
          data-perch="stand"
          data-perch-x="right"
          className="relative flex min-h-[160px] items-center md:min-h-[140px] short:min-h-[88px] gap-5 rounded-2xl card bg-surface/90 p-6 short:px-5 short:py-2 backdrop-blur-md"
        >
          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? 'Turn key sounds on' : 'Turn key sounds off'}
            title={muted ? 'Sound off' : 'Sound on'}
            className="absolute right-2 top-2 flex h-8 w-8 touch:right-1 touch:top-1 touch:h-10 touch:w-10 cursor-pointer items-center justify-center rounded-lg text-fg-3 transition-colors duration-150 ease-out hover:bg-raised hover:text-fg"
          >
            {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
          </button>
          <AnimatePresence mode="wait">
            {info ? (
              <motion.div
                key={info.name}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                className="flex w-full items-center gap-5"
              >
                <div
                  className="flex h-16 w-16 short:h-12 short:w-12 shrink-0 items-center justify-center rounded-xl border border-line bg-raised"
                >
                  {info.icon ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={devicon(info.icon)} alt="" className={`h-10 w-10 short:h-7 short:w-7 ${info.invert ? 'invert' : ''}`} />
                  ) : (
                    <span className="font-mono text-lg font-medium" style={{ color: info.color }}>
                      {info.short}
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-display text-lg font-semibold tracking-[-0.02em]">{info.name}</h3>
                  <p className="mt-1 short:mt-0 pr-6 text-sm leading-6 short:leading-5 text-fg-2">{info.desc}</p>
                </div>
              </motion.div>
            ) : (
              <motion.div key="hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex w-full flex-col items-center gap-3 text-center text-sm text-fg-2">
                <span className="touch:hidden">Hover or press a key</span>
                <span className="hidden touch:inline">Tap a key</span>
                <span className="hidden items-center gap-2 font-mono text-xs text-fg-3 sm:flex touch:hidden">
                  or type
                  {['1–5', 'Q–T', 'A–G', 'Z–B'].map((k) => (
                    <kbd key={k} className="rounded-md border border-line border-b-2 bg-raised px-2 py-0.5 font-mono text-xs text-fg-2">
                      {k}
                    </kbd>
                  ))}
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      </div>

      <Reveal className="relative z-20 rounded-2xl card p-6 md:p-8">
        <h3 className="mb-6 font-display text-2xl font-semibold tracking-[-0.02em]">All skills</h3>
        <dl className="border-t border-line">
          {skillGroups.map((g) => (
            <div key={g.name} className="grid gap-3 border-b border-line py-4 last:border-b-0 last:pb-0 md:grid-cols-[240px_1fr] md:gap-8">
              <dt className="text-[15px] font-medium leading-7">{g.name}</dt>
              <dd>
                <ul className="flex flex-wrap gap-2">
                  {g.items.map((t) => (
                    <li key={t} className="rounded-md border border-line bg-raised px-2 py-1 font-mono text-xs text-fg-2">
                      {t}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      </Reveal>
    </section>
  )
}
