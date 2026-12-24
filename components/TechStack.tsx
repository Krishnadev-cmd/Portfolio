'use client'
import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Volume2, VolumeX } from 'lucide-react'
import { techStack } from '@/lib/data'
import { ENTER_INFO, SELECT_EVENT, SPACE_INFO, devicon, type KeySelect } from '@/lib/keyboard'
import { SectionTitle } from './Reveal'
import { SECTION } from '@/lib/ui'

type Info = { name: string; desc: string; color: string; icon?: string; short?: string; invert?: boolean; level?: number }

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
    <section id="skills" className={`${SECTION} relative flex min-h-[230vh] flex-col`}>
      <SectionTitle index="01" eyebrow="Tools I build with" title="Tech Stack" />

      <div className="sticky top-24 z-20 mx-auto w-full max-w-xl">
        <div
          id="skill-panel"
          data-perch="stand"
          data-perch-x="right"
          className="relative flex min-h-[160px] items-center md:min-h-[140px] gap-5 rounded-2xl card bg-surface/90 p-6 backdrop-blur-md"
        >
          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? 'Turn key sounds on' : 'Turn key sounds off'}
            title={muted ? 'Sound off' : 'Sound on'}
            className="absolute right-2 top-2 flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-fg-3 transition-colors duration-150 ease-out hover:bg-raised hover:text-fg"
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
                  className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-line bg-raised"
                >
                  {info.icon ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={devicon(info.icon)} alt="" className={`h-10 w-10 ${info.invert ? 'invert' : ''}`} />
                  ) : (
                    <span className="font-mono text-lg font-medium" style={{ color: info.color }}>
                      {info.short}
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-display text-lg font-semibold tracking-[-0.02em]">{info.name}</h3>
                  <p className="mt-1 pr-6 text-sm leading-6 text-fg-2">{info.desc}</p>
                  {info.level !== undefined && (
                    <div className="mt-3 flex items-center gap-3">
                      <div className="flex flex-1 gap-[3px]" role="meter" aria-valuenow={info.level} aria-valuemin={0} aria-valuemax={100} aria-label={`${info.name} level`}>
                        {Array.from({ length: 20 }, (_, k) => (
                          <span key={k} className="h-1.5 flex-1" style={{ background: k < Math.round(info.level! / 5) ? info.color : 'rgba(239,233,222,0.08)' }} />
                        ))}
                      </div>
                      <span className="font-mono text-xs text-fg-3 tabular-nums">{info.level}%</span>
                    </div>
                  )}
                </div>
              </motion.div>
            ) : (
              <motion.div key="hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex w-full flex-col items-center gap-3 text-center text-sm text-fg-2">
                Hover or press a key
                <span className="hidden items-center gap-2 font-mono text-xs text-fg-3 sm:flex">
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

      {/* accessible list of the same skills, for screen readers */}
      <ul className="sr-only">
        {techStack.map((s) => (
          <li key={s.name}>
            {s.name}: {s.desc}
          </li>
        ))}
      </ul>
    </section>
  )
}
