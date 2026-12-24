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
