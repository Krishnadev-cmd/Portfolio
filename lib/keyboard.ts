// Shared by the 3D keyboard scene and the Tech Stack info panel.

export type Mod = { label: string; units: number; accent?: boolean; action?: 'clear' | 'contact' | 'space' }

// Physical keys that press the skill keycaps, row by row (skills are techStack[row * 5 + col]).
export const PHYSICAL = ['12345', 'qwert', 'asdfg', 'zxcvb']

export const ROWS: { left: Mod; right: Mod }[] = [
  { left: { label: 'Esc', units: 1.5, accent: true, action: 'clear' }, right: { label: '⌫', units: 2, action: 'clear' } },
  { left: { label: 'Tab', units: 2 }, right: { label: '\\', units: 1.5 } },
  { left: { label: 'Caps', units: 1.75 }, right: { label: 'Enter', units: 1.75, accent: true, action: 'contact' } },
  { left: { label: 'Shift', units: 2.25 }, right: { label: 'Shift', units: 1.25 } },
]

export const BOTTOM: Mod[] = [
  { label: 'Ctrl', units: 1.25 },
  { label: 'Alt', units: 1.25 },
  { label: 'space', units: 4.75, action: 'space' },
  { label: 'Fn', units: 1.25 },
]

export const SPACE_INFO = {
  name: 'Space',
  short: '␣',
  desc: 'Everything above, held together by curiosity, coffee and late-night commits.',
  color: '#f4b860',
}

export const ENTER_INFO = {
  name: 'Enter',
  short: '↵',
  desc: "That's the one. Taking you to the contact form so we can build something together.",
  color: '#f4b860',
}

export type KeySelect = { kind: 'skill'; index: number } | { kind: 'space' | 'enter' | 'clear' }

export const SELECT_EVENT = 'kb:select'

export const devicon = (path: string) => `https://cdn.jsdelivr.net/gh/devicons/devicon/icons/${path}`

// ---------- key sound (synthesised with Web Audio, no files) ----------
let ctx: AudioContext | null = null

export const isMuted = () => typeof window !== 'undefined' && window.localStorage.getItem('keyboard-muted') === '1'

export function playKeySound(down: boolean) {
  if (typeof window === 'undefined' || isMuted()) return
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!AC) return
    if (!ctx) ctx = new AC()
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
}
