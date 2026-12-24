'use client'
import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { techStack } from '@/lib/data'
import {
  BOTTOM,
  PHYSICAL,
  ROWS,
  SELECT_EVENT,
  devicon,
  playKeySound,
  type KeySelect,
  type Mod,
} from '@/lib/keyboard'

/*
  A 3D keyboard fixed behind the whole page. It changes pose per section:
    hero      right side, slow spin
    skills    centred, facing the viewer, keys can be pressed
    projects  turned around, Bongo Cat types on the keys from behind
    about     small, top right, cat still typing (Impact / Experience / Education)
    contact   bottom right, swaying, keycaps bounce
  Section ids and when they take over (fraction of viewport height):
*/
type State = 'hero' | 'skills' | 'projects' | 'about' | 'contact'
const TRIGGERS: { id: string; state: State; threshold: number }[] = [
  { id: 'skills', state: 'skills', threshold: 0.5 },
  { id: 'projects', state: 'projects', threshold: 0.7 },
  { id: 'about', state: 'about', threshold: 0.55 },
  { id: 'contact', state: 'contact', threshold: 0.3 },
]

type Skill = (typeof techStack)[number] & { short?: string; invert?: boolean; icon?: string }

const U = 0.52 // key unit (world)
const GAP = 0.05
const KEY_H = 0.24
const ROW_UNITS = 8.5
const BOARD_W = ROW_UNITS * U
const PAD = 0.2
const CASE_H = 0.32

// ---------- easing ----------
const clamp01 = (x: number) => Math.min(1, Math.max(0, x))
const quadOut = (x: number) => 1 - (1 - x) * (1 - x)
const pingpong = (x: number) => {
  const f = ((x % 2) + 2) % 2
  return f < 1 ? f : 2 - f
}
const backInOut = (x: number) => {
  const c2 = 1.70158 * 1.525
  return x < 0.5
    ? (Math.pow(2 * x, 2) * ((c2 + 1) * 2 * x - c2)) / 2
    : (Math.pow(2 * x - 2, 2) * ((c2 + 1) * (x * 2 - 2) + c2) + 2) / 2
}
const elasticOut = (x: number) => {
  if (x <= 0) return 0
  if (x >= 1) return 1
  return Math.pow(2, -10 * x) * Math.sin((x * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1
}

// ---------- textures ----------
async function loadSvg(url: string): Promise<HTMLImageElement> {
  // Some SVGs have no width/height, which breaks drawImage in Firefox: add them.
  const text = await (await fetch(url)).text()
  const fixed = text.replace(/<svg([^>]*?)>/, (m, attrs: string) =>
    /\swidth=/.test(attrs) ? m : `<svg${attrs} width="256" height="256">`
  )
  const blobUrl = URL.createObjectURL(new Blob([fixed], { type: 'image/svg+xml' }))
  const img = new Image()
  await new Promise<void>((res, rej) => {
    img.onload = () => res()
    img.onerror = rej
    img.src = blobUrl
  })
  return img
}

function keyTexture(units: number, opts: { legend?: string; text?: string; textColor?: string; accent?: boolean }) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(256 * units)
  canvas.height = 256
  const g = canvas.getContext('2d')!
  const draw = (icon?: HTMLImageElement, invert?: boolean) => {
    g.clearRect(0, 0, canvas.width, canvas.height)
    if (opts.legend) {
      g.fillStyle = 'rgba(240,240,240,0.4)'
      g.font = '600 38px ui-monospace, monospace'
      g.fillText(opts.legend, 22, 50)
    }
    if (icon) {
      const s = 128
      const off = document.createElement('canvas')
      off.width = off.height = s
      const o = off.getContext('2d')!
      o.drawImage(icon, 0, 0, s, s)
      if (invert) {
        const d = o.getImageData(0, 0, s, s)
        for (let i = 0; i < d.data.length; i += 4) {
          d.data[i] = 255 - d.data[i]
          d.data[i + 1] = 255 - d.data[i + 1]
          d.data[i + 2] = 255 - d.data[i + 2]
        }
        o.putImageData(d, 0, 0)
      }
      g.drawImage(off, (canvas.width - s) / 2, (canvas.height - s) / 2 + 6)
    } else if (opts.text) {
      g.fillStyle = opts.textColor ?? 'rgba(240,240,240,0.75)'
      const size = opts.text.length > 4 ? 46 : 60
      g.font = `700 ${size}px ui-monospace, monospace`
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillText(opts.text, canvas.width / 2, canvas.height / 2 + 6)
      g.textAlign = 'start'
      g.textBaseline = 'alphabetic'
    }
    tex.needsUpdate = true
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  draw()
  return { tex, draw }
}

type KeyObj = {
  group: THREE.Group
  cap: THREE.Mesh
  mat: THREE.MeshStandardMaterial
  color: THREE.Color
  select: KeySelect | null
  mod?: Mod
  id: string
  press: number // 0..1
  released?: boolean
  floatY: number
  floatV: number
  amp: number
  period: number
  phase: number
}

export default function KeyboardScene() {
  const mountRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // ---------- renderer / scene ----------
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
    renderer.setSize(window.innerWidth, window.innerHeight)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    mount.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(35, window.innerWidth / window.innerHeight, 0.1, 100)
    camera.position.set(0, 4.6, 7.2)
    camera.lookAt(0, 0, 0)

    scene.add(new THREE.HemisphereLight(0xfff1dc, 0x1a1412, 1.1))
    const key = new THREE.DirectionalLight(0xffffff, 2.2)
    key.position.set(3, 7, 5)
    scene.add(key)
    const rim = new THREE.PointLight(0xffae23, 14, 12)
    rim.position.set(-3, -1, 2)
    scene.add(rim)

    // ---------- stars (space theme) ----------
    const starGeo = new THREE.BufferGeometry()
    const STAR_N = 700
    const starPos = new Float32Array(STAR_N * 3)
    for (let i = 0; i < STAR_N; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 40
      starPos[i * 3 + 1] = (Math.random() - 0.5) * 24
      starPos[i * 3 + 2] = -6 - Math.random() * 18
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3))
    const stars = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({ color: 0xfff1dc, size: 0.05, transparent: true, opacity: 0.6, sizeAttenuation: true })
    )
    scene.add(stars)

    // ---------- keyboard ----------
    const root = new THREE.Group() // pose (position / rotation / scale)
    const board = new THREE.Group()
    root.add(board)
    scene.add(root)

    const rowsCount = 5
    const depth = rowsCount * U + (rowsCount - 1) * GAP
    const caseW = BOARD_W + PAD * 2
    const caseD = depth + PAD * 2

    const caseMat = new THREE.MeshStandardMaterial({ color: 0x24201e, roughness: 0.55, metalness: 0.35 })
    const caseMesh = new THREE.Mesh(new RoundedBoxGeometry(caseW, CASE_H, caseD, 4, 0.14), caseMat)
    caseMesh.position.y = -CASE_H / 2
    board.add(caseMesh)

    const plateMat = new THREE.MeshStandardMaterial({ color: 0x110f0e, roughness: 0.9 })
    const plate = new THREE.Mesh(new THREE.BoxGeometry(BOARD_W + 0.08, 0.02, depth + 0.08), plateMat)
    plate.position.y = 0.005
    board.add(plate)

    const glow = new THREE.Mesh(
      new RoundedBoxGeometry(caseW - 0.1, 0.03, caseD - 0.1, 2, 0.1),
      new THREE.MeshBasicMaterial({ color: 0xffae23, transparent: true, opacity: 0.85 })
    )
    glow.position.y = -CASE_H - 0.005
    board.add(glow)

    // Bongo Cat (public/keyboard, MIT, from Naresh-Khatri/3d-portfolio): two frames, one per paw.
    // In the projects pose the board's front edge (local +z) faces away, and the cat lies along it.
    const CAT_W = BOARD_W * 0.8
    const CAT_SLOPE = Math.atan2(75, 317) // the drawing's own baseline runs downhill to the right
    const catLoader = new THREE.TextureLoader()
    const catFrames = ['/keyboard/bongo-1.png', '/keyboard/bongo-2.png'].map((url) => {
      const map = catLoader.load(url)
      map.colorSpace = THREE.SRGBColorSpace
      const sprite = new THREE.Sprite(
        new THREE.SpriteMaterial({ map, transparent: true, toneMapped: false, depthTest: false, depthWrite: false })
      )
      sprite.renderOrder = 10 // paws reach over the keys
      sprite.center.set(0.59, 0.256) // middle of the baseline
      sprite.scale.set(CAT_W, (CAT_W * 289) / 457, 1)
      sprite.visible = false
      board.add(sprite)
      return sprite
    })
    let catFrame = -1
    let catStart = 0
    const edgeA = new THREE.Vector3()
    const edgeB = new THREE.Vector3()

    const keys: KeyObj[] = []
    const capGeoCache = new Map<number, THREE.BufferGeometry>()
    const capGeo = (w: number) => {
      const k = Math.round(w * 1000)
      if (!capGeoCache.has(k)) capGeoCache.set(k, new RoundedBoxGeometry(w, KEY_H, U - GAP * 0.2, 3, 0.06))
      return capGeoCache.get(k)!
    }

    const addKey = (
      x: number,
      z: number,
      units: number,
      w: number,
      opts: { id: string; select: KeySelect | null; mod?: Mod; color: string; accent?: boolean; legend?: string; skill?: Skill }
    ) => {
      const group = new THREE.Group()
      group.position.set(x + w / 2, KEY_H / 2 + 0.02, z)
      const mat = new THREE.MeshStandardMaterial({
        color: opts.accent ? 0xf0a01a : 0x34302d,
        roughness: 0.6,
        metalness: 0.05,
        emissive: new THREE.Color(opts.color),
        emissiveIntensity: 0,
      })
      const cap = new THREE.Mesh(capGeo(w), mat)
      group.add(cap)

      const label = opts.skill
        ? keyTexture(units, { legend: opts.legend, text: opts.skill.short, textColor: opts.skill.color })
        : keyTexture(units, {
            text: opts.mod?.action === 'space' ? '<KD/>' : opts.mod?.label,
            textColor: opts.accent ? '#161413' : undefined,
          })
      if (opts.skill?.icon) {
        loadSvg(devicon(opts.skill.icon))
          .then((img) => label.draw(img, opts.skill?.invert))
          .catch(() => {})
      }
      const top = new THREE.Mesh(
        new THREE.PlaneGeometry(w - 0.06, U - GAP - 0.06),
        new THREE.MeshBasicMaterial({ map: label.tex, transparent: true, toneMapped: false })
      )
      top.rotation.x = -Math.PI / 2
      top.position.y = KEY_H / 2 + 0.002
      group.add(top)
      cap.userData.keyIndex = keys.length
      top.userData.keyIndex = keys.length

      board.add(group)
      keys.push({
        group,
        cap,
        mat,
        color: new THREE.Color(opts.color),
        select: opts.select,
        mod: opts.mod,
        id: opts.id,
        press: 0,
        floatY: 0,
        floatV: 0,
        amp: (0.35 + Math.random() * 0.45) * (0.6 + 0.4 * (units > 1.5 ? 0.6 : 1)),
        period: 2 + Math.random() * 2,
        phase: Math.random() * Math.PI * 2,
      })
    }

    const layoutRow = (items: { units: number; make: (x: number, w: number) => void }[], z: number) => {
      const n = items.length
      const avail = BOARD_W - GAP * (n - 1)
      let x = -BOARD_W / 2
      for (const it of items) {
        const w = (it.units / ROW_UNITS) * avail
        it.make(x, w)
        x += w + GAP
      }
      void z
    }

    const modSelect = (m: Mod): KeySelect | null =>
      m.action === 'clear' ? { kind: 'clear' } : m.action === 'space' ? { kind: 'space' } : m.action === 'contact' ? { kind: 'enter' } : null

    const physicalToKey = new Map<string, number>()
    ROWS.forEach((row, r) => {
      const z = -depth / 2 + U / 2 + r * (U + GAP)
      const mk = (m: Mod, id: string) => ({
        units: m.units,
        make: (x: number, w: number) => {
          if (m.label === 'Esc') physicalToKey.set('escape', keys.length)
          if (m.label === '⌫') physicalToKey.set('backspace', keys.length)
          addKey(x, z, m.units, w, { id, select: modSelect(m), mod: m, color: '#ffae23', accent: m.accent })
        },
      })
      const skillItems = [0, 1, 2, 3, 4].map((c) => {
        const idx = r * 5 + c
        const skill = techStack[idx] as Skill | undefined
        return {
          units: 1,
          make: (x: number, w: number) => {
            if (!skill) return
            physicalToKey.set(PHYSICAL[r][c], keys.length)
            addKey(x, z, 1, w, {
              id: `s${idx}`,
              select: { kind: 'skill', index: idx },
              color: skill.color,
              legend: PHYSICAL[r][c].toUpperCase(),
              skill,
            })
          },
        }
      })
      layoutRow([mk(row.left, `m${r}l`), ...skillItems, mk(row.right, `m${r}r`)], z)
    })
    {
      const z = -depth / 2 + U / 2 + 4 * (U + GAP)
      layoutRow(
        BOTTOM.map((m, i) => ({
          units: m.units,
          make: (x: number, w: number) => addKey(x, z, m.units, w, { id: `b${i}`, select: modSelect(m), mod: m, color: '#ffae23' }),
        })),
        z
      )
    }

    // far-row keys under each paw (local x runs right to left on screen in that pose)
    const farKeyAt = (x: number) => {
      let best = -1
      keys.forEach((k, i) => {
        if (k.id.startsWith('b') && (best < 0 || Math.abs(k.group.position.x - x) < Math.abs(keys[best].group.position.x - x))) best = i
      })
      return best
    }
    const catKeys = [farKeyAt(CAT_W * 0.49), farKeyAt(-CAT_W * 0.14)]

    // ---------- pose per state ----------
    let state: State = 'hero'
    const isMobile = () => window.innerWidth < 768
    const target = (s: State) => {
      const m = isMobile()
      const r = Math.min(1, (window.innerWidth / window.innerHeight) * 1.05)
      const scale = r * (s === 'hero' ? 0.8 : s === 'contact' ? (m ? 0.32 : 0.75) : s === 'skills' ? (m ? 0.88 : 1.05) : s === 'about' ? (m ? 0.32 : 0.42) : 0.95)
      const pos =
        s === 'hero'
          ? m
            ? { x: 0, y: -1.5, z: 0 }
            : { x: 2.1, y: 0.1, z: 0 }
          : s === 'about'
            ? m
              ? { x: 0.66, y: 1.8, z: 0 }
              : { x: 2.7, y: 1.35, z: 0 }
          : s === 'contact'
            ? m
              ? { x: 0.66, y: 1.8, z: 0 }
              : { x: 2.4, y: -0.8, z: 0 }
            : s === 'skills'
              ? { x: 0, y: -1.15, z: 0 }
              : { x: 0, y: s === 'projects' && !m ? -0.55 : 0, z: 0 }
      const rot =
        s === 'projects' || s === 'about' || s === 'contact'
          ? { x: Math.PI, y: Math.PI / 18, z: Math.PI } // turned right around, long back edge up top
          : { x: 0, y: s === 'skills' ? (m ? Math.PI / 6 : Math.PI / 12) : 0, z: 0 }
      return { pos, rot, scale }
    }

    const cur = { pos: { x: 0, y: 0, z: 0 }, rot: { x: 0, y: 0, z: 0 }, scale: 0.001 }
    let from = structuredClone(cur)
    let to = target('hero')
    let t0 = performance.now()
    let stateStart = t0
    let lift = 0 // extra height that keeps the board right under the info panel
    const corner = new THREE.Vector3()
    let loopY = 0 // spin / sway offset, folded into cur on state change
    const revealStart = performance.now()

    const setState = (s: State, instant = false) => {
      if (s === state && !instant) return
      cur.rot.y += loopY
      loopY = 0
      state = s
      from = structuredClone(cur)
      to = target(s)
      t0 = instant || reduce ? performance.now() - 10000 : performance.now()
      stateStart = performance.now()
      if (s !== 'skills') setHover(-1)
    }

    const currentState = (): State => {
      let s: State = 'hero'
      for (const { id, state: st, threshold } of TRIGGERS) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= window.innerHeight * threshold) s = st
      }
      return s
    }

    // ---------- interaction ----------
    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2(9, 9)
    let hover = -1
    let pointerKey = -1
    const setHover = (i: number) => {
      if (i === hover) return
      hover = i
      document.body.style.cursor = i >= 0 ? 'pointer' : ''
      if (i >= 0 && keys[i].select?.kind === 'skill') emit(keys[i].select!)
    }
    const emit = (sel: KeySelect) => window.dispatchEvent(new CustomEvent<KeySelect>(SELECT_EVENT, { detail: sel }))

    const pressKey = (i: number) => {
      const k = keys[i]
      k.press = 1
      playKeySound(true)
      if (k.select) emit(k.select)
      if (k.select?.kind === 'enter') {
        window.setTimeout(() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' }), 450)
      }
    }
    const releaseKey = (i: number) => {
      if (i < 0 || !keys[i]) return
      keys[i].press = Math.min(keys[i].press, 0.99) // starts the return
      keys[i].released = true
      playKeySound(false)
    }

    const pickKey = (clientX: number, clientY: number) => {
      pointer.set((clientX / window.innerWidth) * 2 - 1, -(clientY / window.innerHeight) * 2 + 1)
      raycaster.setFromCamera(pointer, camera)
      const hits = raycaster.intersectObjects(
        keys.map((k) => k.cap),
        false
      )
      return hits.length ? (hits[0].object.userData.keyIndex as number) : -1
    }

    const blockedTarget = (t: EventTarget | null) =>
      t instanceof Element && !!t.closest('a, button, input, textarea, select, label, [data-no-keyboard]')

    let mouseX = 0
    let mouseY = 0
    const onMove = (e: PointerEvent) => {
      mouseX = e.clientX / window.innerWidth - 0.5
      mouseY = e.clientY / window.innerHeight - 0.5
      if (state !== 'skills' || e.pointerType !== 'mouse' || blockedTarget(e.target)) return setHover(-1)
      setHover(pickKey(e.clientX, e.clientY))
    }
    const onDown = (e: PointerEvent) => {
      if (state !== 'skills' || blockedTarget(e.target)) return
      const i = pickKey(e.clientX, e.clientY)
      if (i >= 0) {
        pointerKey = i
        pressKey(i)
      }
    }
    const onUp = () => {
      releaseKey(pointerKey)
      pointerKey = -1
    }

    const isTyping = (t: EventTarget | null) =>
      t instanceof HTMLElement && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)
    const held = new Map<string, number>()
    const onKeyDown = (e: KeyboardEvent) => {
      if (state !== 'skills' || e.repeat || e.metaKey || e.ctrlKey || e.altKey || isTyping(e.target)) return
      const k = e.key.toLowerCase()
      const i = physicalToKey.get(k)
      if (i === undefined) return
      held.set(k, i)
      pressKey(i)
    }
    const onKeyUp = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase()
      const i = held.get(k)
      if (i !== undefined) {
        held.delete(k)
        releaseKey(i)
      }
    }

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight
      camera.updateProjectionMatrix()
      renderer.setSize(window.innerWidth, window.innerHeight)
      to = target(state)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('resize', onResize)

    // ---------- loop ----------
    const qBase = new THREE.Quaternion()
    const qTilt = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.12, 0.0072, 0.12))
    const qSide = new THREE.Quaternion()
    const qState = new THREE.Quaternion()
    const euler = new THREE.Euler()
    let raf = 0
    let last = performance.now()
    let running = true

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      if (!running) return
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now

      setState(currentState())

      // tween base pose (1s, quad out)
      const e = quadOut(clamp01((now - t0) / 1000))
      cur.pos.x = from.pos.x + (to.pos.x - from.pos.x) * e
      cur.pos.y = from.pos.y + (to.pos.y - from.pos.y) * e
      cur.pos.z = from.pos.z + (to.pos.z - from.pos.z) * e
      cur.rot.x = from.rot.x + (to.rot.x - from.rot.x) * e
      cur.rot.y = from.rot.y + (to.rot.y - from.rot.y) * e
      cur.rot.z = from.rot.z + (to.rot.z - from.rot.z) * e
      cur.scale = from.scale + (to.scale - from.scale) * e

      // looping motion on top
      const since = (now - stateStart) / 1000
      if (reduce) loopY = 0
      else if (state === 'hero') loopY = 2 * Math.PI * backInOut(pingpong(since / 10))
      else if (state === 'contact' && !isMobile()) loopY = 0.3 * Math.sin(Math.max(0, since - 0.8) * 0.7) // gentle sway, the cat stays at the back
      else loopY = 0

      const reveal = reduce ? 1 : elasticOut(clamp01((now - revealStart) / 1500))
      // Tech Stack: the panel slides up and sticks while scrolling, so the board follows it.
      // Uses the panel's top plus a fixed height, so text changes on hover never move the keys.
      const panel = state === 'skills' && e === 1 ? document.getElementById('skill-panel') : null
      if (panel) {
        root.updateMatrixWorld(true)
        const vh = window.innerHeight
        const screenY = (x: number) => ((1 - board.localToWorld(corner.set(x, KEY_H, -depth / 2)).project(camera).y) / 2) * vh
        const boardTop = Math.min(screenY(-BOARD_W / 2), screenY(BOARD_W / 2))
        const wanted = panel.getBoundingClientRect().top + 160 + 24
        // about 6.4 world units per viewport height at this camera
        lift += ((boardTop - wanted) / vh) * 6.4 * (reduce ? 1 : Math.min(1, dt * 9))
        lift = Math.min(1.6, Math.max(0, lift))
      } else if (state !== 'skills') lift += (0 - lift) * Math.min(1, dt * 5)
      root.position.set(cur.pos.x + mouseX * 0.15, cur.pos.y + lift - mouseY * 0.1, cur.pos.z)
      root.scale.setScalar(Math.max(0.001, cur.scale * reveal))
      qSide.setFromEuler(euler.set(0, isMobile() ? -Math.PI / 6 : -Math.PI / 12, 0))
      qState.setFromEuler(euler.set(cur.rot.x, cur.rot.y + loopY, cur.rot.z))
      qBase.copy(qTilt).multiply(qSide).multiply(qState)
      root.quaternion.copy(qBase)

      // keys: press + floating
      keys.forEach((k, i) => {
        if (k.released) {
          k.press = Math.max(0, k.press - dt * 9)
          if (k.press === 0) k.released = false
        }
        const floatTarget =
          state === 'contact' && !reduce && since > 0.8 + i * 0.12
            ? k.amp * (0.5 - 0.5 * Math.cos(((since - i * 0.12) * 2 * Math.PI) / k.period + k.phase))
            : 0
        // springy, a little elastic
        k.floatV += ((floatTarget - k.floatY) * 70 - k.floatV * 7) * dt
        k.floatY += k.floatV * dt
        k.group.position.y = KEY_H / 2 + 0.02 + k.floatY - k.press * 0.09
        const lit = i === hover || (state === 'skills' && k.press > 0.2) ? 0.3 : 0
        k.mat.emissiveIntensity += (lit - k.mat.emissiveIntensity) * Math.min(1, dt * 14)
      })

      // the cat shows up shortly after the turn starts, then swaps paws every 0.1s
      const catHere = state !== 'hero' && state !== 'skills'
      if (!catHere) catStart = now
      const catTime = (now - catStart) / 1000 // keeps running between sections, so the cat never blinks out
      const catOn = catHere && (reduce || catTime > 0.3)
      const frame = !catOn ? -1 : reduce ? 0 : Math.floor((catTime - 0.3) / 0.1) % 2
      if (frame !== catFrame) {
        catFrame = frame
        catFrames.forEach((f, i) => (f.visible = i === frame))
        if (frame >= 0 && !reduce) {
          const k = keys[catKeys[frame]]
          k.press = 1
          k.released = true
        }
      }
      if (catOn) {
        // lie along the board's far edge as it appears on screen
        root.updateMatrixWorld(true)
        board.localToWorld(edgeA.set(BOARD_W / 2, KEY_H, depth / 2)).project(camera)
        board.localToWorld(edgeB.set(-BOARD_W / 2, KEY_H, depth / 2)).project(camera)
        const lean = Math.atan2(edgeB.y - edgeA.y, (edgeB.x - edgeA.x) * camera.aspect) + CAT_SLOPE
        catFrames.forEach((f) => {
          f.position.set(0, KEY_H + 0.04, depth / 2 - U * 0.35)
          f.material.rotation = lean
        })
      }

      stars.rotation.y = mouseX * 0.05 + now * 0.00001
      stars.rotation.x = mouseY * 0.03

      renderer.render(scene, camera)
    }
    raf = requestAnimationFrame(tick)

    const onVisibility = () => {
      running = !document.hidden
      last = performance.now()
    }
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      cancelAnimationFrame(raf)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('resize', onResize)
      document.body.style.cursor = ''
      scene.traverse((o) => {
        const m = o as THREE.Mesh
        m.geometry?.dispose()
        const mat = m.material as THREE.Material | THREE.Material[] | undefined
        ;(Array.isArray(mat) ? mat : mat ? [mat] : []).forEach((x) => {
          ;(x as THREE.MeshBasicMaterial).map?.dispose()
          x.dispose()
        })
      })
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  return <div ref={mountRef} aria-hidden className="pointer-events-none fixed inset-0 z-0" />
}
