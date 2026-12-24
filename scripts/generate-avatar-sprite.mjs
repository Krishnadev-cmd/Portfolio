// Generates the pixel-art avatar sprite sheet: public/sprites/avatar.png
// Run with: node scripts/generate-avatar-sprite.mjs
//
// Layout: 4 columns x 7 rows of 24x24 frames (96 x 168 px).
//   row 0 idle   row 1 walk   row 2 jump (crouch, rise, fall, land)
//   row 3 sit    row 4 wave   row 5 hang  row 6 type (at a laptop)
// Swap the PNG for your own art with the same grid and everything keeps working.

import { writeFileSync, mkdirSync } from 'node:fs'
import { deflateSync } from 'node:zlib'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const FW = 24
const FH = 24
const COLS = 4
const ROWS = 7

const PALETTE = {
  H: '#2a1c15', // hair / beard
  h: '#4a3326', // hair highlight
  S: '#c98b5f', // skin
  s: '#a86d47', // skin shadow
  E: '#120c0a', // eyes
  M: '#7a3f2e', // mouth
  T: '#2b2b31', // tee
  t: '#1d1d22', // tee shade
  P: '#34425f', // pants
  p: '#273149', // pants shade
  O: '#ececec', // shoes
  A: '#ffae23', // headset (amber accent)
  a: '#c9831a', // headset shade
  L: '#4a4a52', // laptop lid
  l: '#2f2f35', // laptop base
  K: '#0d0908', // outline (auto)
}

// --- parts (local 12-wide grid; global x offset 6) --------------------------
const HEAD = [
  '..HhH..HhH..',
  '.HHHHHHHHHH.',
  'HHhHHHHHHhHH',
  'HHHHHHHHHHHH',
  'HHSSSSSSSSHH',
  'HSSSSSSSSSSH',
  'HSSESSSSESSH',
  'ASSSSSSSSSSA',
  'AsSHHHHHHSsA',
  'aHHSSMMSSHHa',
  '.HHHHHHHHHH.',
  '..HHHHHHHH..',
  '....ssss....',
]
const HEAD_BLINK_ROW = 'HSSsSSSSsSSH'
const HEAD_HAPPY_ROWS = ['HSSESSSSESSH', 'HSESESSESESH']

const TORSO = [
  '.TTTTTTTTTT.',
  '.TTTTTTTTTT.',
  '.TTTttTTTTT.',
  '.TTTTTTTTTT.',
  '.TtTTTTTTtT.',
  '.PPPPPPPPPP.',
]

const LEGS = {
  stand: ['..PPP..PPP..', '..PpP..PpP..', '..OOOO.OOOO.'],
  stepA: ['.PPP....PPP.', 'PPp......PpP', 'OOOO.....OOOO'.slice(0, 12)],
  pass: ['...PPPPPP...', '....PpPP....', '....OOOOO...'],
  tuck: ['..PPPPPPPP..', '...OOO.OOO..', '............'],
  crouch: ['.PPPP..PPPP.', '.OOOOO.OOOOO', '............'],
  sitA: ['.PPPPPPPPPP.', '..PpP..PpP..', '..OOO..OOO..'],
  sitB: ['.PPPPPPPPPP.', '...PpP..PpP.', '...OOO..OOO.'],
  dangleA: ['..PPP..PPP..', '..PpP...PpP.', '..OOO...OOO.'],
  dangleB: ['..PPP..PPP..', '.PpP...PpP..', '.OOO...OOO..'],
}

// --- canvas helpers -----------------------------------------------------------
const sheet = Array.from({ length: FH * ROWS }, () => Array(FW * COLS).fill('.'))

function frame(col, row) {
  const g = Array.from({ length: FH }, () => Array(FW).fill('.'))
  const put = (x, y, c) => {
    if (c === '.' || x < 0 || y < 0 || x >= FW || y >= FH) return
    g[y][x] = c
  }
  const blit = (rows, ox, oy) => rows.forEach((r, y) => [...r].forEach((c, x) => put(ox + x, oy + y, c)))
  const commit = () => {
    // auto outline
    const out = g.map((r) => r.slice())
    for (let y = 0; y < FH; y++)
      for (let x = 0; x < FW; x++) {
        if (g[y][x] !== '.') continue
        const n = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => {
          const v = g[y + dy]?.[x + dx]
          return v && v !== '.'
        })
        if (n) out[y][x] = 'K'
      }
    out.forEach((r, y) => r.forEach((c, x) => (sheet[row * FH + y][col * FW + x] = c)))
  }
  return { put, blit, commit }
}

function head(f, oy, variant) {
  const rows = HEAD.slice()
  if (variant === 'blink') rows[6] = HEAD_BLINK_ROW
  if (variant === 'happy') { rows[5] = HEAD_HAPPY_ROWS[0]; rows[6] = HEAD_HAPPY_ROWS[1]; rows[9] = 'aHHSMMMMSHHa' }
  f.blit(rows, 6, oy)
}

// arms: 'down' | 'up' | 'waveA' | 'waveB' | 'out' | 'swingA' | 'swingB' | 'type0' | 'type1'
function arms(f, oy, pose) {
  const L = 6 // left edge of torso grid (global x)
  const R = 17
  const down = (x, swing = 0) => {
    f.put(x, oy, 'T'); f.put(x, oy + 1, 'T')
    f.put(x, oy + 2 + swing, 'S'); f.put(x, oy + 3 + swing, 's')
  }
  const up = (x, high = 0) => {
    f.put(x, oy, 'T'); f.put(x, oy - 1, 'T')
    for (let y = oy - 2; y >= oy - 7 - high; y--) f.put(x, y, 'S')
    f.put(x, oy - 8 - high, 's')
  }
  switch (pose) {
    case 'down': down(L); down(R); break
    case 'swingA': down(L, 1); down(R, -1); break
    case 'swingB': down(L, -1); down(R, 1); break
    case 'up': up(L - 1, 6); up(R + 1, 6); f.put(L, oy, 'T'); f.put(R, oy, 'T'); break
    case 'waveA': down(L); up(R + 1); f.put(R, oy, 'T'); f.put(R + 2, oy - 8, 'S'); break
    case 'waveB': down(L); up(R + 1); f.put(R, oy, 'T'); f.put(R, oy - 8, 'S'); break
    case 'out':
      for (let x = L - 3; x <= L; x++) f.put(x, oy, x > L - 2 ? 'T' : 'S')
      for (let x = R; x <= R + 3; x++) f.put(x, oy, x < R + 2 ? 'T' : 'S')
      break
    case 'type0': case 'type1': {
      const lift = pose === 'type0' ? 0 : 1
      f.put(L, oy, 'T'); f.put(R, oy, 'T')
      f.put(L, oy + 1, 'T'); f.put(R, oy + 1, 'T')
      f.put(L + 1, oy + 2 - lift, 'S'); f.put(L + 2, oy + 2 - lift, 'S')
      f.put(R - 1, oy + 1 + lift, 'S'); f.put(R - 2, oy + 1 + lift, 'S')
      break
    }
  }
}

function body(f, oy) {
  f.blit(TORSO, 6, oy)
}

function legs(f, oy, kind) {
  f.blit(LEGS[kind], 6, oy)
}

// Standard character: head at y=1+b, torso at 14+b, legs at 20.
function standing(col, row, { bob = 0, face, armPose = 'down', leg = 'stand', legY = 20 } = {}) {
  const f = frame(col, row)
  legs(f, legY, leg)
  body(f, 14 + bob)
  arms(f, 14 + bob, armPose)
  head(f, 1 + bob, face)
  f.commit()
}

// row 0 — idle
standing(0, 0)
standing(1, 0, { bob: 1 })
standing(2, 0, { face: 'blink' })
standing(3, 0, { bob: 1 })

// row 1 — walk
standing(0, 1, { leg: 'stepA', armPose: 'swingA' })
standing(1, 1, { leg: 'pass', bob: -1 })
standing(2, 1, { leg: 'stepA', armPose: 'swingB' })
standing(3, 1, { leg: 'pass', bob: -1 })

// row 2 — jump: crouch, rise, fall, land
standing(0, 2, { bob: 2, leg: 'crouch', legY: 21, face: 'blink' })
standing(1, 2, { armPose: 'up', leg: 'tuck', bob: 1, legY: 20, face: 'happy' })
standing(2, 2, { armPose: 'out', leg: 'stand' })
standing(3, 2, { bob: 2, leg: 'crouch', legY: 21 })

// row 3 — sit on an edge (seat line is y=19, legs dangle below)
for (let i = 0; i < 4; i++) {
  const f = frame(i, 3)
  legs(f, 19, i % 2 ? 'sitB' : 'sitA')
  body(f, 13)
  arms(f, 13, 'down')
  head(f, 0, i === 2 ? 'blink' : undefined)
  f.commit()
}

// row 4 — wave
standing(0, 4, { armPose: 'waveA', face: 'happy' })
standing(1, 4, { armPose: 'waveB', face: 'happy' })
standing(2, 4, { armPose: 'waveA', face: 'happy' })
standing(3, 4, { armPose: 'waveB' })

// row 5 — hang (hands at the very top of the frame)
for (let i = 0; i < 4; i++) {
  const f = frame(i, 5)
  legs(f, 21, i % 2 ? 'dangleB' : 'dangleA')
  body(f, 15)
  arms(f, 15, 'up') // hands reach y=1, just above the head
  head(f, 2, i === 3 ? 'blink' : undefined)
  f.commit()
}

// row 6 — typing at a laptop (seated, laptop lid faces the viewer)
for (let i = 0; i < 4; i++) {
  const f = frame(i, 6)
  body(f, 14)
  arms(f, 14, i % 2 ? 'type1' : 'type0')
  head(f, 1, i === 3 ? 'blink' : undefined)
  // laptop lid
  for (let y = 16; y <= 21; y++) for (let x = 4; x <= 19; x++) f.put(x, y, 'L')
  f.put(11, 18, 'A'); f.put(12, 18, 'A'); f.put(11, 19, 'a'); f.put(12, 19, 'a')
  for (let x = 2; x <= 21; x++) f.put(x, 22, 'l')
  f.commit()
}

// --- PNG encoding ---------------------------------------------------------------
const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})
const crc32 = (buf) => {
  let c = 0xffffffff
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}
const chunk = (type, data) => {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length)
  const td = Buffer.concat([Buffer.from(type), data])
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td))
  return Buffer.concat([len, td, crc])
}
const rgba = (c, bg) => {
  if (c === '.' || !PALETTE[c]) return bg ?? [0, 0, 0, 0]
  const v = PALETTE[c]
  return [parseInt(v.slice(1, 3), 16), parseInt(v.slice(3, 5), 16), parseInt(v.slice(5, 7), 16), 255]
}
function encode(scale = 1, bg) {
  const W = FW * COLS * scale
  const H = FH * ROWS * scale
  const raw = Buffer.alloc((W * 4 + 1) * H)
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const sx = Math.floor(x / scale), sy = Math.floor(y / scale)
      let px = rgba(sheet[sy][sx], bg)
      if (bg && (sx % FW === 0 || sy % FH === 0)) px = [90, 90, 90, 255]
      raw.set(px, y * (W * 4 + 1) + 1 + x * 4)
    }
  }
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4)
  ihdr[8] = 8; ihdr[9] = 6
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ])
}
const png = encode()
// optional: node scripts/generate-avatar-sprite.mjs <preview.png> writes an 8x preview with a grid
if (process.argv[2]) writeFileSync(process.argv[2], encode(8, [60, 56, 54, 255]))

const here = dirname(fileURLToPath(import.meta.url))
const out = join(here, '..', 'public', 'sprites', 'avatar.png')
mkdirSync(dirname(out), { recursive: true })
writeFileSync(out, png)
console.log(`wrote ${out} (${FW * COLS}x${FH * ROWS})`)
