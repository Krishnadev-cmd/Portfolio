'use client'
import { useEffect, useRef } from 'react'
import { currentSceneState, heroSpace, isPhone, type SceneState } from '@/lib/scene-state'

/*
  The page background: a black hole with a glowing disk, seen edge on.

  The shape is drawn directly rather than simulated: an even white halo, a thin ring, a smoky blue
  centre and a tapering disk that sweeps up into the halo. All lengths are in units of the ring's
  radius, and colours are written as they appear on screen.
*/

const VERT = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`

const VIEW = `#version 300 es
precision highp float;
uniform vec2 res; uniform vec3 hole; uniform float time, dim, travel; uniform vec2 look;
out vec4 o;

float hash(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
vec3 hash3(vec3 p){ return vec3(hash(p), hash(p + 17.3), hash(p + 41.7)); }
float noise(vec3 p){
  vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(mix(hash(i), hash(i+vec3(1,0,0)), f.x), mix(hash(i+vec3(0,1,0)), hash(i+vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i+vec3(0,0,1)), hash(i+vec3(1,0,1)), f.x), mix(hash(i+vec3(0,1,1)), hash(i+vec3(1,1,1)), f.x), f.y), f.z);
}
float stars(vec3 d, float n, float keep, float size){
  vec3 q = d * n, id = floor(q), h = hash3(id);
  if (h.x > keep) return 0.;
  vec3 s = normalize(id + .25 + .5 * hash3(id + 5.));
  float tw = .75 + .25 * sin(time * (1. + 2. * h.y) + h.z * 40.);
  return smoothstep(size, 0., length(d - s) * n) * (.25 + .75 * h.y * h.y) * tw;
}

mat3 rotY(float a){ float c = cos(a), s = sin(a); return mat3(c,0,s, 0,1,0, -s,0,c); }
mat3 rotX(float a){ float c = cos(a), s = sin(a); return mat3(1,0,0, 0,c,-s, 0,s,c); }
vec3 screen(vec3 a, vec3 b){ return 1. - (1. - clamp(a, 0., 1.)) * (1. - clamp(b, 0., 1.)); }

void main(){
  vec2 uv = (gl_FragCoord.xy - .5 * res) / res.y;
  vec2 m = (uv - hole.xy) / hole.z;
  float r = length(m);
  float ro = length(m - vec2(-.045, .05)); // the halo sits a touch higher on the left
  float px = 1. / (hole.z * res.y); // one pixel

  // sky: blue haze fading to black, with a few stars pushed outward by gravity
  vec3 c = vec3(.055, .082, .122) * exp(-r * r / 34.) + vec3(.004, .005, .008);
  vec2 bent = uv - m / max(r * r, 1.) * hole.z * 1.6;
  vec3 d = rotY(look.x + time * .003 + travel * .4) * rotX(look.y) * normalize(vec3(bent, -1.));
  c += vec3(.80, .87, 1.) * (.75 * stars(d, 60., .09, .06) + .5 * stars(d, 130., .07, .11)) * smoothstep(1.7, 2.4, r);
  c += vec3(.215, .20, .195) * exp(-max(ro - 1.74, 0.) / .27); // glow spilling off the halo

  // the centre, brightening toward the ring
  vec3 centre = vec3(.212, .247, .306) + .165 * pow(min(r, 1.), 3.);
  c = mix(c, centre, smoothstep(1.5, 1.2, r));

  // the halo
  float halo = smoothstep(.88, 1.22, r) * smoothstep(1.80, 1.53, ro);
  vec3 white = mix(vec3(.935), vec3(1., .992, .994), smoothstep(1.15, 1.5, r));
  white = mix(white, vec3(1., .93, .94), smoothstep(1.56, 1.76, ro));
  c = mix(c, white, halo);
  c = screen(c, vec3(.60, .60, .61) * exp(-pow((r - 1.) / max(.024, .9 * px), 2.)));

  // the disk, climbing to the right
  float roll = .166 + look.x * .3;
  vec2 q = vec2(cos(roll) * m.x + sin(roll) * m.y, cos(roll) * m.y - sin(roll) * m.x);
  float x = abs(q.x), y = q.y + .13;
  float s = clamp(x / (q.x > 0. ? 3.5 : 3.75), 0., 1.);
  float inside = smoothstep(1.35, .9, x);
  float drift = time * .05;
  float lower = mix(.19 * sqrt(1. - s), .115, inside);
  float flare = .40 * exp(-max(x - 1.70, 0.) / .27);
  float upper = mix(.19 * pow(1. - s, .6) + flare, .115, smoothstep(1.62, 1.3, x));
  float h = y > 0. ? y / max(upper, 1e-3) : -y / max(lower, 1e-3);
  // fine threads that run along the disk and follow it up into the halo
  float threads = noise(vec3(h * 9. + (y > 0. ? 0. : 40.), q.x * 1.3 - drift * sign(q.x), 3.)) * .6
                + noise(vec3(h * 21., q.x * 2.6 - drift * 1.6 * sign(q.x), 9.)) * .4;
  // where the disk is only a few pixels thick the threads would flicker, so blend them out
  float detail = smoothstep(4., 16., (y > 0. ? upper : lower) / px);
  threads = mix(.5, threads, detail);
  float ragged = .16 * (noise(vec3(q.x * 9. - drift * 4., h * 2., 5.)) - .5);
  float body = smoothstep(1.02, mix(.45, .35, inside), h + ragged);
  float solid = smoothstep(.6, .05, h);
  float outer = smoothstep(1.6, 2.1, x);
  body *= mix(1., mix(smoothstep(.20, .66, threads), 1., solid * smoothstep(1., .7, s)), outer);
  body *= smoothstep(1., .93, s);
  vec3 gas = mix(vec3(1., .945, .91), vec3(1., .99, .985), smoothstep(.9, 1.3, x));
  gas = mix(gas, mix(vec3(.80, .66, .62), vec3(1., .985, .975), smoothstep(.34, .78, threads + solid * .42)), outer);
  c = mix(c, gas, body);
  // faint wisps hanging under the front of the disk
  float wisp = smoothstep(.45, .95, .6 * noise(vec3(q.x * 3. - drift * 3., y * 30., 14.)) + .4 * noise(vec3(q.x * 9. - drift * 5., y * 55., 21.)));
  c = screen(c, vec3(.60, .56, .55) * wisp * smoothstep(.0, -.1, y) * smoothstep(-.27, -.12, y) * smoothstep(3., 1.5, x));
  // soft light around the disk
  c = screen(c, vec3(.20, .185, .18) * exp(-max(h - 1., 0.) * max(y > 0. ? upper : lower, .05) / .09) * smoothstep(1.03, .8, s) * (1. - body));

  c *= dim;
  c += (hash(vec3(gl_FragCoord.xy, 1.)) - .5) / 255.; // dither, no banding
  o = vec4(c, 1.);
}`

type Pose = { x: number; y: number; r: number; dim: number }

// x and y are fractions of the viewport from its centre. r is the radius of the thin ring as a
// fraction of the viewport height; the halo reaches 1.7 times further, the disk 3.6 times.
// Sections with running text get a dimmer sky.
const POSES: Record<SceneState, Pose> = {
  hero: { x: 0.22, y: 0.21, r: 0.105, dim: 1 },
  skills: { x: 0.36, y: 0.2, r: 0.06, dim: 0.75 },
  projects: { x: 0.33, y: 0.22, r: 0.075, dim: 0.9 },
  about: { x: 0.24, y: -0.3, r: 0.11, dim: 0.5 },
  contact: { x: 0.25, y: 0.2, r: 0.1, dim: 0.9 },
}
const POSES_MOBILE: Record<SceneState, Pose> = {
  hero: { x: 0, y: -0.163, r: 0.041, dim: 1 }, // replaced by the measured free space, see poseFor
  skills: { x: 0, y: -0.24, r: 0.06, dim: 0.9 },
  projects: { x: 0.22, y: 0.3, r: 0.035, dim: 0.9 },
  about: { x: 0.1, y: -0.36, r: 0.05, dim: 0.45 },
  contact: { x: 0.1, y: -0.36, r: 0.05, dim: 0.45 },
}

export default function BlackHole() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const gl = canvas?.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' })
    if (!canvas || !gl) return // the plain page colour is the fallback
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const program = (frag: string) => {
      const pr = gl.createProgram()!
      for (const [type, src] of [
        [gl.VERTEX_SHADER, VERT],
        [gl.FRAGMENT_SHADER, frag],
      ] as const) {
        const sh = gl.createShader(type)!
        gl.shaderSource(sh, src)
        gl.compileShader(sh)
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) console.error('Black hole shader:', gl.getShaderInfoLog(sh))
        gl.attachShader(pr, sh)
      }
      gl.bindAttribLocation(pr, 0, 'p')
      gl.linkProgram(pr)
      return pr
    }

    const quad = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, quad)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)

    const view = program(VIEW)
    gl.useProgram(view)
    const u = (n: string) => gl.getUniformLocation(view, n)
    const loc = { res: u('res'), hole: u('hole'), time: u('time'), dim: u('dim'), travel: u('travel'), look: u('look') }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio, 1.5)
      canvas.width = Math.round(window.innerWidth * dpr)
      canvas.height = Math.round(window.innerHeight * dpr)
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(loc.res, canvas.width, canvas.height)
    }
    resize()

    const poseFor = (): Pose => {
      const s = currentSceneState()
      const h = window.innerHeight
      if (!isPhone()) {
        // sizes are set for wide screens; shrink on narrower ones so it stays clear of the text
        const p = POSES[s]
        return { ...p, r: p.r * Math.min(1, window.innerWidth / h / 1.6) }
      }
      if (s !== 'hero') return POSES_MOBILE[s]
      const space = heroSpace()
      // no room under the buttons: let it rise over the bottom edge instead
      if (space.tight) return { x: 0, y: -0.5, r: 0.045, dim: 1 }
      return { x: 0, y: 0.5 - (space.top + space.height * 0.25) / h, r: (space.height * 0.096) / h, dim: 1 }
    }
    const cur = { ...poseFor() }
    let travel = window.scrollY / window.innerHeight
    const look = { x: 0, y: 0 }
    const mouse = { x: 0, y: 0 }

    const draw = (now: number, k: number) => {
      const to = poseFor()
      for (const key of ['x', 'y', 'r', 'dim'] as const) cur[key] += (to[key] - cur[key]) * k
      travel += (window.scrollY / window.innerHeight - travel) * k
      look.x += (mouse.x * 0.06 - look.x) * k
      look.y += (mouse.y * 0.04 - look.y) * k
      gl.uniform3f(loc.hole, (cur.x * window.innerWidth) / window.innerHeight, cur.y, cur.r)
      gl.uniform1f(loc.time, reduce ? 0 : now / 1000)
      gl.uniform1f(loc.dim, cur.dim)
      gl.uniform1f(loc.travel, reduce ? 0 : travel * 0.35)
      gl.uniform2f(loc.look, look.x, look.y)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    let raf = 0
    let last = 0
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      if (now - last < 30) return // about 30fps is plenty for a slow sky
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      draw(now, 1 - Math.exp(-dt * 3))
    }
    const still = () => draw(0, 1) // reduced motion: redraw only when something changed
    const onResize = () => {
      resize()
      if (reduce) still()
    }
    const onMove = (e: PointerEvent) => {
      mouse.x = e.clientX / window.innerWidth - 0.5
      mouse.y = e.clientY / window.innerHeight - 0.5
    }
    window.addEventListener('resize', onResize)
    if (reduce) {
      still()
      window.addEventListener('scroll', still, { passive: true })
    } else {
      raf = requestAnimationFrame(tick)
      window.addEventListener('pointermove', onMove, { passive: true })
    }

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('scroll', still)
      window.removeEventListener('pointermove', onMove)
      gl.deleteProgram(view)
      gl.deleteBuffer(quad)
    }
  }, [])

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-0 h-full w-full" />
}
