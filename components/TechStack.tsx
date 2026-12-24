'use client'
import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Volume2, VolumeX } from 'lucide-react'
import { techStack } from '@/lib/data'
import { SectionTitle } from './Reveal'

type Skill = (typeof techStack)[number] & { short?: string; invert?: boolean; level?: number }

// Physical keys that press the skill keycaps, row by row.
const PHYSICAL = ['12345', 'qwert', 'asdfg', 'zxcvb']

type Mod = { label: string; units: number; accent?: boolean; action?: 'clear' | 'contact' | 'space' }
const ROWS: { left: Mod; right?: Mod }[] = [
  { left: { label: 'Esc', units: 1.5, accent: true, action: 'clear' }, right: { label: '⌫', units: 2, action: 'clear' } },
  { left: { label: 'Tab', units: 2 }, right: { label: '\\', units: 1.5 } },
  { left: { label: 'Caps', units: 1.75 }, right: { label: 'Enter', units: 1.75, accent: true, action: 'contact' } },
  { left: { label: 'Shift', units: 2.25 }, right: { label: 'Shift', units: 1.25 } },
]
const BOTTOM: Mod[] = [
  { label: 'Ctrl', units: 1.25 },
  { label: 'Alt', units: 1.25 },
  { label: 'space', units: 4.75, action: 'space' },
  { label: 'Fn', units: 1.25 },
]

const SPACE_INFO = {
  name: 'Space',
  desc: 'Everything above, held together by curiosity, coffee and late-night commits.',
  color: '#ffae23',
}
const ENTER_INFO = {
  name: 'Enter',
  desc: "That's the one. Taking you to the contact form so we can build something together.",
  color: '#ffae23',
}

const devicon = (path: string) => `https://cdn.jsdelivr.net/gh/devicons/devicon/icons/${path}`

/** Mechanical key sound made on the fly with Web Audio: no sound files needed. */
function useKeySound() {
  const ctxRef = useRef<AudioContext | null>(null)
  const [muted, setMuted] = useState(false)

  useEffect(() => {
    setMuted(window.localStorage.getItem('keyboard-muted') === '1')
    return () => {
      ctxRef.current?.close()
    }
  }, [])

  const toggle = () =>
    setMuted((m) => {
      window.localStorage.setItem('keyboard-muted', m ? '0' : '1')
      return !m
    })

  const play = useCallback(
    (down: boolean) => {
      if (muted) return
      try {
        const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
        if (!AC) return
        if (!ctxRef.current) ctxRef.current = new AC()
        const ctx = ctxRef.current
        if (ctx.state === 'suspended') ctx.resume()
        const t = ctx.currentTime

        const len = Math.floor(ctx.sampleRate * (down ? 0.035 : 0.025))
        const buf = ctx.createBuffer(1, len, ctx.sampleRate)
        const data = buf.getChannelData(0)
        for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 5)
        const noise = ctx.createBufferSource()
        noise.buffer = buf
        const band = ctx.createBiquadFilter()
        band.type = 'bandpass'
        band.frequency.value = (down ? 2200 : 3400) + Math.random() * 400
        band.Q.value = 1.4
        const ng = ctx.createGain()
        ng.gain.value = down ? 0.55 : 0.3
        noise.connect(band).connect(ng).connect(ctx.destination)
        noise.start(t)

        if (down) {
          const osc = ctx.createOscillator()
          const og = ctx.createGain()
          osc.type = 'sine'
          osc.frequency.setValueAtTime(170, t)
          osc.frequency.exponentialRampToValueAtTime(60, t + 0.06)
          og.gain.setValueAtTime(0.22, t)
          og.gain.exponentialRampToValueAtTime(0.001, t + 0.08)
          osc.connect(og).connect(ctx.destination)
          osc.start(t)
          osc.stop(t + 0.09)
        }
      } catch {
        /* audio is optional */
      }
    },
    [muted]
  )

  return { play, muted, toggle }
}

function Keycap({
  units,
  color,
  pressed,
  active,
  accent,
  legend,
  label,
  onDown,
  onUp,
  onHover,
  children,
}: {
  units: number
  color?: string
  pressed: boolean
  active?: boolean
  accent?: boolean
  legend?: string
  label: string
  onDown: () => void
  onUp: () => void
  onHover?: () => void
  children: React.ReactNode
}) {
  const down = (e: PointerEvent) => {
    e.preventDefault()
    onDown()
  }
  return (
    <button
      type="button"
      aria-label={label}
      className="keycap"
      data-pressed={pressed || undefined}
      data-active={active || undefined}
      data-accent={accent || undefined}
      style={{ flexGrow: units, '--c': color ?? 'var(--action)' } as CSSProperties}
      onPointerDown={down}
      onPointerUp={onUp}
      onPointerLeave={() => pressed && onUp()}
      onPointerEnter={onHover}
      onFocus={onHover}
      onKeyDown={(e) => {
        if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) {
          e.preventDefault()
          onDown()
        }
      }}
      onKeyUp={(e) => (e.key === 'Enter' || e.key === ' ') && onUp()}
    >
      <span className="keycap-top">
        {legend && <span className="keycap-legend">{legend}</span>}
        {children}
      </span>
    </button>
  )
}

export default function TechStack() {
  const [active, setActive] = useState<number | 'space' | 'enter' | null>(null)
  const [pressed, setPressed] = useState<string | null>(null)
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const inView = useRef(false)
  const { play, muted, toggle } = useKeySound()

  const press = useCallback(
    (id: string, then?: () => void) => {
      setPressed(id)
      play(true)
      then?.()
    },
    [play]
  )
  const release = useCallback(() => {
    setPressed((p) => {
      if (p) play(false)
      return null
    })
  }, [play])

  const runMod = (m: Mod) => {
    if (m.action === 'clear') setActive(null)
    if (m.action === 'space') setActive('space')
    if (m.action === 'contact') {
      setActive('enter')
      window.setTimeout(() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' }), 450)
    }
  }

  // physical keyboard support while the section is on screen
  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => (inView.current = e.isIntersecting), { threshold: 0.35 })
    io.observe(el)

    const isTyping = (t: EventTarget | null) =>
      t instanceof HTMLElement && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)

    const onDown = (e: KeyboardEvent) => {
      if (!inView.current || e.repeat || e.metaKey || e.ctrlKey || e.altKey || isTyping(e.target)) return
      const k = e.key.toLowerCase()
      const row = PHYSICAL.findIndex((r) => r.includes(k))
      if (row !== -1) {
        const idx = row * 5 + PHYSICAL[row].indexOf(k)
        if (idx < techStack.length) {
          press(`s${idx}`, () => setActive(idx))
        }
      } else if (k === 'escape' || k === 'backspace') {
        press(k === 'escape' ? 'm0l' : 'm0r', () => setActive(null))
      }
    }
    const onUp = () => release()
    window.addEventListener('keydown', onDown)
    window.addEventListener('keyup', onUp)
    return () => {
      io.disconnect()
      window.removeEventListener('keydown', onDown)
      window.removeEventListener('keyup', onUp)
    }
  }, [press, release])

  // gentle 3D tilt that follows the pointer
  const onStageMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = stageRef.current
    if (!el || e.pointerType !== 'mouse') return
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    el.style.setProperty('--ry', `${x * 10}deg`)
    el.style.setProperty('--rx-extra', `${-y * 6}deg`)
  }
  const onStageLeave = () => {
    stageRef.current?.style.setProperty('--ry', '0deg')
    stageRef.current?.style.setProperty('--rx-extra', '0deg')
  }

  const info =
    active === 'space'
      ? { ...SPACE_INFO, icon: undefined, short: '␣', level: undefined, invert: false }
      : active === 'enter'
        ? { ...ENTER_INFO, icon: undefined, short: '↵', level: undefined, invert: false }
        : active === null
          ? null
          : (techStack[active] as Skill)
  const glow = info?.color ?? '#ffae23'

  const skillKey = (idx: number, row: number, col: number) => {
    const s = techStack[idx] as Skill | undefined
    if (!s) return null
    const id = `s${idx}`
    return (
      <Keycap
        key={id}
        units={1}
        color={s.color}
        pressed={pressed === id}
        active={active === idx}
        legend={PHYSICAL[row][col].toUpperCase()}
        label={s.name}
        onDown={() => press(id, () => setActive(idx))}
        onUp={release}
        onHover={() => setActive(idx)}
      >
        {s.icon ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={devicon(s.icon)} alt="" loading="lazy" className={`keycap-icon ${s.invert ? 'invert' : ''}`} />
        ) : (
          <span className="font-mono text-[calc(var(--u)*0.26)] font-bold" style={{ color: s.color }}>
            {s.short}
          </span>
        )}
      </Keycap>
    )
  }

  const modKey = (m: Mod, id: string) => (
    <Keycap
      key={id}
      units={m.units}
      accent={m.accent}
      pressed={pressed === id}
      active={(m.action === 'space' && active === 'space') || (m.action === 'contact' && active === 'enter')}
      label={m.action === 'contact' ? 'Enter: go to contact' : m.label}
      onDown={() => press(id, () => runMod(m))}
      onUp={release}
    >
      <span className={`font-mono ${m.action === 'space' ? 'text-[calc(var(--u)*0.2)] tracking-[0.3em]' : 'text-[calc(var(--u)*0.2)]'}`}>
        {m.action === 'space' ? '<KD/>' : m.label}
      </span>
    </Keycap>
  )

  return (
    <section ref={sectionRef} id="skills" className="relative mx-auto max-w-[var(--page-width)] overflow-hidden px-4 py-20 sm:px-6">
      <SectionTitle eyebrow="Tools I build with" title="Tech Stack" />

      {/* display */}
      <div className="relative z-20 mx-auto -mb-6 max-w-xl sm:-mb-10">
        <div data-perch="stand" data-perch-x="right" className="flex min-h-[132px] items-center gap-5 rounded-xl border border-white/10 bg-[#1d1b1a]/85 p-5 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.9)] backdrop-blur-md">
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

      {/* keyboard stage */}
      <div ref={stageRef} onPointerMove={onStageMove} onPointerLeave={onStageLeave} className="kb-stage relative z-10 mx-auto max-w-[900px] pb-10 pt-2">
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 h-[70%] w-[80%] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-25 blur-[90px] transition-colors duration-500"
          style={{ background: glow }}
        />
        <div className="kb" role="group" aria-label="Tech stack keyboard">
          <div className="kb-rows">
            {ROWS.map((row, r) => (
              <div key={r} className="kb-row">
                {modKey(row.left, `m${r}l`)}
                {[0, 1, 2, 3, 4].map((c) => skillKey(r * 5 + c, r, c))}
                {row.right && modKey(row.right, `m${r}r`)}
              </div>
            ))}
            <div className="kb-row">{BOTTOM.map((m, i) => modKey(m, `b${i}`))}</div>
          </div>
        </div>
      </div>

      <div className="relative z-20 flex justify-center">
        <button
          type="button"
          onClick={toggle}
          className="inline-flex cursor-pointer items-center gap-2 rounded-sm border border-white/10 px-3 py-1.5 text-xs text-[var(--foreground)]/60 transition-colors hover:border-[var(--action)] hover:text-[var(--action)]"
        >
          {muted ? <VolumeX size={14} /> : <Volume2 size={14} />} {muted ? 'Sound off' : 'Sound on'}
        </button>
      </div>
    </section>
  )
}
