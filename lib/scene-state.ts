// Which section owns the background right now. Shared by the keyboard and the black hole.
export type SceneState = 'hero' | 'skills' | 'projects' | 'about' | 'contact'

/** A section takes over once its top passes this fraction of the viewport height. */
const TRIGGERS: { id: string; state: SceneState; threshold: number }[] = [
  { id: 'skills', state: 'skills', threshold: 0.5 },
  { id: 'projects', state: 'projects', threshold: 0.7 },
  { id: 'about', state: 'about', threshold: 0.55 },
  { id: 'contact', state: 'contact', threshold: 0.3 },
]

export function currentSceneState(): SceneState {
  let s: SceneState = 'hero'
  for (const { id, state, threshold } of TRIGGERS) {
    const el = document.getElementById(id)
    if (el && el.getBoundingClientRect().top <= window.innerHeight * threshold) s = state
  }
  return s
}

/** Upright phones get their own layout. A phone on its side is laid out like a small desktop. */
export const isPhone = () => window.innerWidth < 768 && window.innerHeight >= window.innerWidth

/** Free space below the hero buttons on upright phones, in px from the top of the page. */
export function heroSpace() {
  const cta = document.getElementById('hero-cta')?.getBoundingClientRect()
  const top = (cta ? cta.bottom + window.scrollY : window.innerHeight * 0.52) + 16
  const height = window.innerHeight - 40 - top
  return { top, height, tight: height < 140 }
}
