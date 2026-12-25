'use client'
import { useEffect, useRef, useState } from 'react'
import { SPRITE_ROWS, type SpriteAnim } from './Sprite'

/*
  A pixel "mini me" that hops between perches as you scroll.

  Mark any element as a perch:
    data-perch="stand" | "sit" | "hang"   (default "stand")
    data-perch-x="left" | "center" | "right"   (default "right")
  "stand" and "sit" use the element's top edge, "hang" grabs its bottom edge.
  While the mascot rests on a perch, that element gets a data-mascot-on attribute.
*/

type Kind = 'stand' | 'sit' | 'hang'
type Box = { left: number; top: number }

const LINES = [
  "Hi! I'm Krishnadev's mini-me.",
  'Keep scrolling, I will follow you!',
  'Made from a 24px sprite sheet.',
  'Want to build something together?',
  'Psst... the projects are below.',
]

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)

export default function Mascot() {
  const wrapRef = useRef<HTMLDivElement>(null)
  const spriteRef = useRef<HTMLDivElement>(null)
  const waveUntil = useRef(0)
  const [bubble, setBubble] = useState<string | null>(null)
  const lineIndex = useRef(0)

  useEffect(() => {
    const wrap = wrapRef.current
    const sprite = spriteRef.current
    if (!wrap || !sprite) return

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const scale = () => (window.innerWidth < 640 ? 2 : 3)

    let perches: Element[] = []
    const collect = () => {
      perches = Array.from(document.querySelectorAll('[data-perch]'))
    }
    collect()
    const collectTimer = window.setInterval(collect, 1500)

    const boxFor = (el: Element): Box | null => {
      const r = el.getBoundingClientRect()
      if (r.width === 0 && r.height === 0) return null
      const s = scale()
      const kind = (el.getAttribute('data-perch') || 'stand') as Kind
      let ax = el.getAttribute('data-perch-x') || 'right'
      // on a phone held sideways the middle spot would cover the small label above the heading
      if (ax === 'center' && window.innerHeight <= 500) ax = 'right'
      let x = ax === 'left' ? r.left + 14 * s : ax === 'center' ? r.left + r.width / 2 : r.right - 14 * s
      x = clamp(x, 12 * s + 6, window.innerWidth - 12 * s - 6)
      const top = kind === 'hang' ? r.bottom - 2 * s : kind === 'sit' ? r.top - 19 * s : r.top - 24 * s
      return { left: x - 12 * s, top }
    }

    // The visible perch closest to 40% of the viewport height, with some stickiness
    // so the mascot does not flip between two perches that are about as close.
    const distance = (el: Element) => {
      const r = el.getBoundingClientRect()
      if (r.width === 0) return Infinity
      const vh = window.innerHeight
      const y = el.getAttribute('data-perch') === 'hang' ? r.bottom : r.top
      if (y < 100 || y > vh - 40) return Infinity
      return Math.abs(y - vh * 0.4)
    }
    const pick = (): Element | null => {
      let best: Element | null = null
      let bestD = Infinity
      for (const el of perches) {
        const d = distance(el)
        if (d < bestD) {
          bestD = d
          best = el
        }
      }
      if (current && current !== best) {
        const cd = distance(current)
        if (cd !== Infinity && cd - bestD < 120) return current
      }
      return best
    }

    // The projects section belongs to the cat on the keyboard (same thresholds as KeyboardScene).
    const catsTurn = () => {
      const vh = window.innerHeight
      const projects = document.getElementById('projects')?.getBoundingClientRect().top ?? Infinity
      const about = document.getElementById('about')?.getBoundingClientRect().top ?? Infinity
      return projects <= vh * 0.7 && about > vh * 0.55
    }

    let current: Element | null = null
    let onEl: Element | null = null
    let mode: 'jump' | 'walk' | null = null
    let start: Box = { left: 0, top: 0 }
    let pos: Box | null = null
    let t0 = 0
    let dur = 0
    let landedAt = 0
    let facing = 1
    let poseKey = ''
    let raf = 0

    const setPose = (anim: SpriteAnim, frame?: number) => {
      const key = `${anim}:${frame ?? ''}`
      if (key === poseKey) return
      poseKey = key
      sprite.style.setProperty('--row', String(SPRITE_ROWS[anim]))
      sprite.style.setProperty('--dur', anim === 'walk' ? '0.5s' : anim === 'wave' ? '0.6s' : '0.9s')
      if (frame === undefined) {
        sprite.removeAttribute('data-frame')
      } else {
        sprite.setAttribute('data-frame', '')
        sprite.style.setProperty('--frame', String(frame))
      }
    }

    const setOn = (el: Element | null) => {
      if (el === onEl) return
      onEl?.removeAttribute('data-mascot-on')
      el?.setAttribute('data-mascot-on', '')
      onEl = el
    }

    const tick = (now: number) => {
      const s = scale()
      sprite.style.setProperty('--s', String(s))
      const target = catsTurn() ? null : pick()
      wrap.inert = !target

      if (!target) {
        wrap.style.opacity = '0'
        // reappear at the next perch instead of flying in from the old one
        pos = null
        current = null
        mode = null
        setOn(null)
        raf = requestAnimationFrame(tick)
        return
      }
      wrap.style.opacity = '1'

      if (target !== current) {
        const b = boxFor(target)
        if (b) {
          if (!pos || reduce) {
            pos = b
          } else {
            start = { ...pos }
            const dx = b.left - start.left
            const dy = b.top - start.top
            const dist = Math.hypot(dx, dy)
            mode = Math.abs(dy) < 6 * s && Math.abs(dx) < window.innerWidth * 0.7 ? 'walk' : 'jump'
            dur = mode === 'walk' ? clamp(Math.abs(dx) / 0.22, 300, 1800) : clamp(420 + dist * 0.3, 520, 1100)
            if (Math.abs(dx) > 2) facing = dx < 0 ? -1 : 1
            t0 = now
          }
          current = target
          setOn(null)
        }
      }

      const b = current ? boxFor(current) : null
      if (b && pos) {
        if (mode && now - t0 < dur) {
          const u = (now - t0) / dur
          if (mode === 'walk') {
            pos = { left: lerp(start.left, b.left, u), top: lerp(start.top, b.top, u) }
            setPose('walk')
          } else {
            const e = ease(u)
            const arc = Math.min(180, 30 * s + Math.abs(b.left - start.left) * 0.15)
            pos = {
              left: lerp(start.left, b.left, e),
              top: lerp(start.top, b.top, e) - arc * Math.sin(Math.PI * u),
            }
            setPose('jump', u < 0.1 ? 0 : u < 0.5 ? 1 : u < 0.9 ? 2 : 3)
          }
        } else {
          if (mode) {
            mode = null
            landedAt = now
          }
          pos = b
          const kind = (current?.getAttribute('data-perch') || 'stand') as Kind
          if (now < waveUntil.current && kind === 'stand') setPose('wave')
          else if (now - landedAt < 140) setPose('jump', 3)
          else setPose(kind === 'hang' ? 'hang' : kind === 'sit' ? 'sit' : 'idle')
          setOn(current)
        }
        wrap.style.transform = `translate3d(${Math.round(pos.left)}px, ${Math.round(pos.top)}px, 0)`
        sprite.style.transform = `scaleX(${facing})`
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      window.clearInterval(collectTimer)
      onEl?.removeAttribute('data-mascot-on')
    }
  }, [])

  useEffect(() => {
    if (!bubble) return
    const t = window.setTimeout(() => setBubble(null), 2600)
    return () => window.clearTimeout(t)
  }, [bubble])

  const greet = () => {
    waveUntil.current = performance.now() + 1800
    setBubble(LINES[lineIndex.current % LINES.length])
    lineIndex.current += 1
  }

  return (
    <div
      ref={wrapRef}
      className="pointer-events-none fixed left-0 top-0 z-40 opacity-0 transition-opacity duration-300 will-change-transform"
    >
      {bubble && (
        <div className="bubble absolute bottom-full left-1/2 mb-2 w-max max-w-[220px] -translate-x-1/2 bg-fg px-3 py-2 font-mono text-xs text-background">
          {bubble}
        </div>
      )}
      <button
        type="button"
        onClick={greet}
        aria-label="Say hi to the pixel avatar"
        className="pointer-events-auto block cursor-pointer"
      >
        <div ref={spriteRef} className="sprite" aria-hidden />
      </button>
    </div>
  )
}
