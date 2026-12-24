'use client'
import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Volume2, VolumeX } from 'lucide-react'
import { techStack } from '@/lib/data'
import { ENTER_INFO, SELECT_EVENT, SPACE_INFO, devicon, type KeySelect } from '@/lib/keyboard'
import { SectionTitle } from './Reveal'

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
    <section id="skills" className="relative mx-auto flex min-h-[120vh] max-w-[var(--page-width)] flex-col px-4 py-24 sm:px-6">
      <SectionTitle eyebrow="Tools I build with" title="Tech Stack" />

      <div className="sticky top-24 z-20 mx-auto w-full max-w-xl">
        <div
          data-perch="stand"
          data-perch-x="right"
          className="relative flex min-h-[124px] items-center gap-5 rounded-xl border border-white/10 bg-[#1d1b1a]/80 p-5 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.9)] backdrop-blur-md"
        >
          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? 'Turn key sounds on' : 'Turn key sounds off'}
            title={muted ? 'Sound off' : 'Sound on'}
            className="absolute right-2 top-2 flex h-7 w-7 cursor-pointer items-center justify-center rounded-sm text-[var(--foreground)]/40 transition-colors hover:text-[var(--action)]"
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
                  className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg border-2 bg-[var(--background)]"
                  style={{ borderColor: info.color, boxShadow: `0 0 18px -4px ${info.color}` }}
                >
                  {info.icon ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={devicon(info.icon)} alt="" className={`h-10 w-10 ${info.invert ? 'invert' : ''}`} />
                  ) : (
                    <span className="font-mono text-lg font-bold" style={{ color: info.color }}>
                      {info.short}
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-lg font-semibold sm:text-xl">{info.name}</h3>
                  <p className="text-xs leading-relaxed text-[var(--foreground)]/70 sm:text-sm">{info.desc}</p>
                  {info.level !== undefined && (
                    <div className="mt-2 flex items-center gap-3">
                      <div className="flex flex-1 gap-[3px]" role="meter" aria-valuenow={info.level} aria-valuemin={0} aria-valuemax={100} aria-label={`${info.name} level`}>
                        {Array.from({ length: 20 }, (_, k) => (
                          <span key={k} className="h-1.5 flex-1" style={{ background: k < Math.round(info.level! / 5) ? info.color : 'rgba(255,255,255,0.1)' }} />
                        ))}
                      </div>
                      <span className="text-xs tabular-nums text-[var(--foreground)]/50">{info.level}%</span>
                    </div>
                  )}
                </div>
              </motion.div>
            ) : (
              <motion.div key="hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full text-center font-mono text-sm text-[var(--foreground)]/60">
                <span className="text-[var(--action)]">$</span> hover or press a key
                <span className="hidden sm:inline"> (or type 1-5, Q-T, A-G, Z-B)</span>
                <span className="ml-1 inline-block h-4 w-2 translate-y-0.5 animate-pulse bg-[var(--action)]" />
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
